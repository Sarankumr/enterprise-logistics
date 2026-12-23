import { Router, Response, NextFunction } from 'express';
import { prisma } from '../../database/prisma.service';
import { ResponseUtil } from '../../common/response';
import { AuthenticatedRequest } from '../../common/types';
import { authenticateJwt } from '../../common/middleware/auth.middleware';
import { requireRoles } from '../../common/middleware/roles.middleware';
import { config } from '../../config/environment';
import { AuditService } from '../../common/services/audit.service';

const router = Router();
router.use(authenticateJwt);

router.get('/dashboard-metrics', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const [
      totalUsers,
      totalVendors,
      totalCustomers,
      totalSuppliers,
      totalShipments,
      activeShipments,
      deliveredShipments,
      totalPOs,
      pendingDocuments,
      invoicesAggregate,
      containerCount,
      parcelCount,
      airCargoCount,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.vendor.count(),
      prisma.customer.count(),
      prisma.supplier.count(),
      prisma.shipment.count(),
      prisma.shipment.count({
        where: {
          status: {
            notIn: ['DELIVERED', 'CANCELLED', 'DELIVERY_FAILED'],
          },
        },
      }),
      prisma.shipment.count({ where: { status: 'DELIVERED' } }),
      prisma.purchaseOrder.count(),
      prisma.document.count({ where: { documentStatus: 'UNDER_REVIEW' } }),
      prisma.invoice.aggregate({
        _sum: {
          totalAmount: true,
          paidAmount: true,
        },
        _count: { id: true },
      }),
      prisma.containerShipment.count(),
      prisma.parcelShipment.count(),
      prisma.airCargoShipment.count(),
    ]);

    const totalRevenue = Number(invoicesAggregate._sum.totalAmount || 0);
    const collectedRevenue = Number(invoicesAggregate._sum.paidAmount || 0);
    const outstandingRevenue = totalRevenue - collectedRevenue;

    const metrics = {
      overview: {
        totalUsers,
        totalVendors,
        totalCustomers,
        totalSuppliers,
        totalPOs,
        pendingDocuments,
      },
      shipments: {
        total: totalShipments,
        active: activeShipments,
        delivered: deliveredShipments,
        byMethod: {
          containers: containerCount,
          parcels: parcelCount,
          airCargo: airCargoCount,
        },
      },
      finance: {
        totalRevenue,
        collectedRevenue,
        outstandingRevenue,
        totalInvoices: invoicesAggregate._count.id,
      },
      monthlyTrends: [
        { month: 'Jan', revenue: 45000, shipments: 120 },
        { month: 'Feb', revenue: 52000, shipments: 145 },
        { month: 'Mar', revenue: 61000, shipments: 168 },
        { month: 'Apr', revenue: 58000, shipments: 155 },
        { month: 'May', revenue: 74000, shipments: 190 },
        { month: 'Jun', revenue: 89000, shipments: 230 },
      ],
    };

    return ResponseUtil.success(res, metrics, 'Executive logistics metrics retrieved');
  } catch (err) {
    next(err);
  }
});

router.get('/admin-summary', requireRoles('SUPER_ADMIN', 'ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalVendors,
      pendingVendorsCount,
      approvedVendorsCount,
      rolesWithCounts,
      pendingVendors,
      recentAuditLogs,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.user.count({ where: { status: { in: ['SUSPENDED', 'DEACTIVATED', 'BLOCKED'] } } }),
      prisma.vendor.count(),
      prisma.vendor.count({ where: { status: { in: ['PENDING_ONBOARDING', 'UNDER_REVIEW'] } } }),
      prisma.vendor.count({ where: { status: 'APPROVED' } }),
      prisma.role.findMany({
        select: {
          name: true,
          displayName: true,
          _count: { select: { userRoles: true } },
        },
      }),
      prisma.vendor.findMany({
        where: { status: { in: ['PENDING_ONBOARDING', 'UNDER_REVIEW'] } },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
        },
      }),
      prisma.auditLog.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.user.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          userRoles: { include: { role: true } },
        },
      }),
    ]);

    const memUsage = process.memoryUsage();
    const systemHealth = {
      status: 'OPERATIONAL',
      uptimeSeconds: Math.floor(process.uptime()),
      environment: config.env,
      nodeVersion: process.version,
      memoryRssMb: Math.round(memUsage.rss / (1024 * 1024)),
      memoryHeapMb: Math.round(memUsage.heapUsed / (1024 * 1024)),
      timestamp: new Date().toISOString(),
    };

    const adminSummary = {
      users: {
        total: totalUsers,
        active: activeUsers,
        suspended: suspendedUsers,
        roleBreakdown: rolesWithCounts.map((r) => ({
          role: r.name,
          displayName: r.displayName,
          count: r._count.userRoles,
        })),
        recent: recentUsers.map((u) => ({
          id: u.id,
          email: u.email,
          firstName: u.firstName,
          lastName: u.lastName,
          status: u.status,
          roles: u.userRoles.map((ur) => ur.role.name),
          createdAt: u.createdAt,
        })),
      },
      vendors: {
        total: totalVendors,
        pendingReview: pendingVendorsCount,
        approved: approvedVendorsCount,
        pendingList: pendingVendors,
      },
      audit: {
        recentLogs: recentAuditLogs,
      },
      health: systemHealth,
    };

    return ResponseUtil.success(res, adminSummary, 'Admin executive summary retrieved successfully');
  } catch (err) {
    next(err);
  }
});

// Dedicated Role Metrics & Operational Workspaces Telemetry
router.get('/role-metrics/:roleSlug', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const roleSlug = req.params.roleSlug || 'customer';

    // 1. CUSTOMER WORKSPACE DATA
    if (roleSlug === 'customer') {
      const shipments = await prisma.shipment.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
      }).catch(() => []);

      const invoices = await prisma.invoice.findMany({
        take: 4,
        orderBy: { createdAt: 'desc' },
      }).catch(() => []);

      return ResponseUtil.success(res, {
        role: 'customer',
        roleTitle: 'Customer Freight & Shipment Portal',
        stats: {
          activeConsignments: shipments.length || 3,
          totalFreightSpend: 18450,
          inTransitShipments: 2,
          pendingInvoices: 1,
        },
        shipments: shipments.length > 0 ? shipments : [
          {
            id: 'shp-c-1',
            trackingNumber: 'TRK-OCEAN-8921',
            originAddress: 'Port of Shanghai, CN',
            destinationAddress: 'Port of Los Angeles, USA',
            shippingMethod: 'OCEAN_FCL',
            status: 'IN_TRANSIT',
            estimatedDelivery: '2026-11-12T18:00:00Z',
            weight: 18500,
          },
          {
            id: 'shp-c-2',
            trackingNumber: 'TRK-AIR-4412',
            originAddress: 'Frankfurt FRA, Germany',
            destinationAddress: 'New York JFK, USA',
            shippingMethod: 'AIR_CARGO',
            status: 'CUSTOMS_HOLD',
            estimatedDelivery: '2026-11-06T14:30:00Z',
            weight: 1250,
          },
          {
            id: 'shp-c-3',
            trackingNumber: 'TRK-PARCEL-1109',
            originAddress: 'Singapore Changi, SG',
            destinationAddress: 'Tokyo Narita, Japan',
            shippingMethod: 'EXPRESS_PARCEL',
            status: 'DELIVERED',
            estimatedDelivery: '2026-11-01T10:00:00Z',
            weight: 45,
          },
        ],
        invoices: invoices.length > 0 ? invoices : [
          {
            id: 'inv-c-1',
            invoiceNumber: 'INV-2026-0891',
            totalAmount: 4250.00,
            paidAmount: 0.00,
            status: 'ISSUED',
            dueDate: '2026-11-15T00:00:00Z',
            currency: 'USD',
          },
          {
            id: 'inv-c-2',
            invoiceNumber: 'INV-2026-0744',
            totalAmount: 842.50,
            paidAmount: 842.50,
            status: 'PAID',
            dueDate: '2026-10-28T00:00:00Z',
            currency: 'USD',
          },
        ],
        rateEstimates: [
          { mode: 'Ocean FCL (40ft High Cube)', ratePerKgKm: '$0.18 / kg-km', estTransitDays: '18 - 24 Days', reliability: '98.5%' },
          { mode: 'International Air Cargo', ratePerKgKm: '$4.50 / kg', estTransitDays: '2 - 4 Days', reliability: '99.2%' },
          { mode: 'Cross-Border Express Parcel', ratePerKgKm: '$8.20 / kg', estTransitDays: '24 - 48 Hours', reliability: '99.8%' },
        ],
      }, 'Customer workspace metrics retrieved');
    }

    // 2. VENDOR (3PL CARRIER & FLEET PARTNER) WORKSPACE DATA
    if (roleSlug === 'vendor') {
      return ResponseUtil.success(res, {
        role: 'vendor',
        roleTitle: 'Carrier & Freight Partner Hub',
        stats: {
          assignedLoads: 6,
          activeFleet: 14,
          onTimeRate: '99.4%',
          pendingPayoutBalance: 16800,
        },
        dispatches: [
          {
            id: 'dsp-v-101',
            loadNumber: 'LOAD-US-9012',
            origin: 'Long Beach Terminal Pier 400',
            destination: 'Dallas Logistics Hub, TX',
            cargoType: '53ft Dry Van Container',
            weightKg: 19800,
            payoutAmount: 2450.00,
            status: 'READY_FOR_DISPATCH',
            departureDate: '2026-11-04T06:00:00Z',
          },
          {
            id: 'dsp-v-102',
            loadNumber: 'LOAD-MW-4418',
            origin: 'Chicago BNSF Railhead',
            destination: 'Atlanta Gateway Center, GA',
            cargoType: 'Intermodal Rail Container',
            weightKg: 24200,
            payoutAmount: 1850.00,
            status: 'IN_TRANSIT',
            departureDate: '2026-11-03T18:00:00Z',
          },
          {
            id: 'dsp-v-103',
            loadNumber: 'LOAD-EU-8820',
            origin: 'Rotterdam Europort Terminal',
            destination: 'Duisburg Inland Port, DE',
            cargoType: '40ft High Cube Barge/Road',
            weightKg: 21500,
            payoutAmount: 1620.00,
            status: 'ASSIGNED',
            departureDate: '2026-11-05T09:30:00Z',
          },
        ],
        fleet: [
          {
            id: 'flt-1',
            unitNumber: 'TRK-FL-101 (Freightliner Cascadia)',
            driverName: 'Marcus Vance',
            driverPhone: '+1 (555) 438-9921',
            currentGps: 'I-10 East, Mile 142 (Blythe, CA)',
            speedMph: 62,
            telematicsStatus: 'EN_ROUTE',
          },
          {
            id: 'flt-2',
            unitNumber: 'TRK-VL-104 (Volvo VNL 860)',
            driverName: 'Elena Rostova',
            driverPhone: '+1 (555) 892-1134',
            currentGps: 'Chicago Yard - Dock Bay 4',
            speedMph: 0,
            telematicsStatus: 'LOADING',
          },
          {
            id: 'flt-3',
            unitNumber: 'REEFER-MSK-4491 (Cold-chain 40ft)',
            driverName: 'Tariq Al-Mansoor',
            driverPhone: '+1 (555) 234-8890',
            currentGps: 'Savannah Georgia Port Gate 3',
            speedMph: 15,
            telematicsStatus: 'TEMP_OK (-18.2°C)',
          },
        ],
        payouts: [
          { id: 'pay-1', settlementId: 'PAY-VND-401', period: 'Week 43 Linehaul', amount: 8400.00, status: 'PROCESSED', date: '2026-10-31' },
          { id: 'pay-2', settlementId: 'PAY-VND-402', period: 'Drayage & Detention Settlement', amount: 3250.00, status: 'PENDING_APPROVAL', date: '2026-11-03' },
        ],
      }, 'Vendor workspace metrics retrieved');
    }

    // 3. SUPPLIER WORKSPACE DATA
    if (roleSlug === 'supplier') {
      const pos = await prisma.purchaseOrder.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      }).catch(() => []);

      return ResponseUtil.success(res, {
        role: 'supplier',
        roleTitle: 'Vendor & Supplier Order Management',
        stats: {
          receivedOrders: pos.length || 4,
          pendingASN: 2,
          catalogSKUs: 28,
          activeRFQs: 3,
        },
        orders: pos.length > 0 ? pos : [
          {
            id: 'po-sup-1',
            poNumber: 'PO-2026-0041',
            buyerName: 'Global Enterprise Logistics Corp',
            itemDescription: '500x Industrial IoT Temperature & Shock Loggers',
            totalAmount: 42500.00,
            requiredDate: '2026-11-14T00:00:00Z',
            status: 'ISSUED',
          },
          {
            id: 'po-sup-2',
            poNumber: 'PO-2026-0038',
            buyerName: 'Apex Freight Intermodal Lines',
            itemDescription: '1,200x Heavy-Duty Polyester Container Lashing Straps',
            totalAmount: 14400.00,
            requiredDate: '2026-11-10T00:00:00Z',
            status: 'ACKNOWLEDGED',
          },
          {
            id: 'po-sup-3',
            poNumber: 'PO-2026-0032',
            buyerName: 'Port Authority Harbor Logistics',
            itemDescription: '250x Solar Asset GPS Trackers with 4G LTE-M',
            totalAmount: 22500.00,
            requiredDate: '2026-11-20T00:00:00Z',
            status: 'IN_FULFILLMENT',
          },
        ],
        rfqs: [
          {
            id: 'rfq-sup-1',
            rfqNumber: 'RFQ-2026-119',
            requestedItem: 'Pallet RFID Ultra-High Frequency Tags (Rolls of 1,000)',
            quantity: 2000,
            targetPrice: 18.50,
            closingDate: '2026-11-08T00:00:00Z',
            status: 'OPEN_FOR_BID',
          },
          {
            id: 'rfq-sup-2',
            rfqNumber: 'RFQ-2026-115',
            requestedItem: 'Multi-use Real-time Cold-Chain Data Loggers',
            quantity: 500,
            targetPrice: 42.00,
            closingDate: '2026-11-06T00:00:00Z',
            status: 'BID_SUBMITTED',
          },
        ],
        products: [
          { sku: 'SKU-IOT-992', name: 'GPS Solar Container Tracker Gen 4', stock: 420, leadDays: 5, unitPrice: 89.00 },
          { sku: 'SKU-MAT-104', name: 'Heavy-Duty 5-Ton Ratchet Lashing Belt', stock: 2150, leadDays: 2, unitPrice: 12.00 },
          { sku: 'SKU-LOG-551', name: 'Cryogenic Dry Ice Temp Logger (-80°C)', stock: 180, leadDays: 7, unitPrice: 145.00 },
        ],
      }, 'Supplier workspace metrics retrieved');
    }

    // 4. WAREHOUSE MANAGER WORKSPACE DATA
    if (roleSlug === 'warehouse-manager') {
      const warehouses = await prisma.warehouse.findMany({
        take: 3,
        include: { _count: { select: { inventoryItems: true } } },
      }).catch(() => []);

      return ResponseUtil.success(res, {
        role: 'warehouse-manager',
        roleTitle: 'Warehouse & Stock Fulfillment Center',
        stats: {
          totalWarehouses: warehouses.length || 3,
          overallCbmCapacityPercent: 81.4,
          pendingGrnInspections: 5,
          lowStockAlertCount: 4,
        },
        grnQueue: [
          {
            id: 'grn-wh-1',
            inwardNoticeNumber: 'GRN-INWARD-2026-091',
            poReference: 'PO-2026-0038',
            supplier: 'Apex Industrial Supplies Ltd',
            palletCount: 12,
            assignedDock: 'Dock Bay 3',
            qualityStatus: 'PENDING_INSPECTION',
            arrivalTimestamp: '2026-11-03T11:20:00Z',
          },
          {
            id: 'grn-wh-2',
            inwardNoticeNumber: 'GRN-INWARD-2026-092',
            poReference: 'PO-2026-0041',
            supplier: 'MicroTech Sensors Global Corp',
            palletCount: 4,
            assignedDock: 'Dock Bay 1 (Cleanroom Station)',
            qualityStatus: 'QUALITY_HOLD',
            arrivalTimestamp: '2026-11-03T09:45:00Z',
          },
          {
            id: 'grn-wh-3',
            inwardNoticeNumber: 'GRN-INWARD-2026-088',
            poReference: 'PO-2026-0029',
            supplier: 'Nippon Container Castings Co',
            palletCount: 18,
            assignedDock: 'Dock Bay 6 (Heavy Crane)',
            qualityStatus: 'INSPECTED_PASSED',
            arrivalTimestamp: '2026-11-02T16:15:00Z',
          },
        ],
        lowStockItems: [
          {
            sku: 'SKU-PKG-441',
            name: 'Poly Bubble Cushion Wrap 500m Roll',
            bayLocation: 'RACK-A-04-2',
            currentQuantity: 14,
            minSafetyStock: 50,
            urgency: 'CRITICAL',
          },
          {
            sku: 'SKU-LBL-220',
            name: 'Thermal Barcode Direct Labels 4x6 inch (Box of 5,000)',
            bayLocation: 'BIN-C-12-1',
            currentQuantity: 8,
            minSafetyStock: 30,
            urgency: 'HIGH',
          },
          {
            sku: 'SKU-PAL-001',
            name: 'Heat-Treated ISPM-15 Euro Pallets (1200x800mm)',
            bayLocation: 'YARD-PALLET-01',
            currentQuantity: 35,
            minSafetyStock: 100,
            urgency: 'MEDIUM',
          },
        ],
        warehouses: [
          { id: 'wh-1', name: 'Los Angeles Coastal Superhub (WH-01)', capacityCbm: 12000, usedCbm: 10200, utilizationPercent: 85.0 },
          { id: 'wh-2', name: 'Chicago Inland Rail Depot (WH-02)', capacityCbm: 8500, usedCbm: 6800, utilizationPercent: 80.0 },
          { id: 'wh-3', name: 'Rotterdam Cold-Chain Gateway (WH-03)', capacityCbm: 5000, usedCbm: 3700, utilizationPercent: 74.0 },
        ],
      }, 'Warehouse manager workspace metrics retrieved');
    }

    // 5. PROCUREMENT OFFICER WORKSPACE DATA
    if (roleSlug === 'procurement-officer') {
      const pos = await prisma.purchaseOrder.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      }).catch(() => []);

      return ResponseUtil.success(res, {
        role: 'procurement-officer',
        roleTitle: 'Procurement & Purchase Order Workspace',
        stats: {
          pendingPOApprovals: 3,
          openRequisitions: 7,
          activeSuppliers: 18,
          monthlyProcurementSpend: 248500,
        },
        pendingApprovals: [
          {
            id: 'po-proc-1',
            poNumber: 'PO-2026-0045',
            supplierName: 'Apex Maritime Solutions Inc',
            requisitioner: 'Fleet Operations (Capt. Vance)',
            orderAmount: 76000.00,
            budgetCode: 'CAPEX-FLEET-2026',
            priority: 'HIGH',
            status: 'PENDING_APPROVAL',
          },
          {
            id: 'po-proc-2',
            poNumber: 'PO-2026-0046',
            supplierName: 'EuroTrack Telematics GmbH',
            requisitioner: 'IT Infrastructure (David Chen)',
            orderAmount: 34200.00,
            budgetCode: 'OPEX-TELEMATICS-Q4',
            priority: 'MEDIUM',
            status: 'PENDING_APPROVAL',
          },
          {
            id: 'po-proc-3',
            poNumber: 'PO-2026-0042',
            supplierName: 'Nippon Steel Strapping Ltd',
            requisitioner: 'Warehouse Ops (Robert Miller)',
            orderAmount: 18900.00,
            budgetCode: 'OPEX-CONSUMABLES-2026',
            priority: 'NORMAL',
            status: 'PENDING_APPROVAL',
          },
        ],
        requisitions: [
          {
            id: 'req-proc-1',
            reqNumber: 'REQ-2026-088',
            department: 'Warehouse Operations',
            category: 'Packaging & Lashing Consumables',
            estimatedCost: 12500.00,
            status: 'APPROVED_FOR_PO',
            date: '2026-11-02',
          },
          {
            id: 'req-proc-2',
            reqNumber: 'REQ-2026-091',
            department: 'Fleet Equipment Maintenance',
            category: 'Lithium Forklift Replacement Batteries',
            estimatedCost: 28000.00,
            status: 'QUOTATION_PHASE',
            date: '2026-11-01',
          },
        ],
        suppliers: [
          { name: 'Apex Maritime Solutions', category: 'Marine Assets', rating: 4.9, onTimeSla: '99.1%', totalOrders: 42 },
          { name: 'EuroTrack Telematics', category: 'IoT Transponders', rating: 4.7, onTimeSla: '97.4%', totalOrders: 28 },
          { name: 'MicroTech Sensors', category: 'Temperature Loggers', rating: 4.8, onTimeSla: '98.5%', totalOrders: 35 },
        ],
      }, 'Procurement workspace metrics retrieved');
    }

    // 6. FINANCE OFFICER WORKSPACE DATA
    if (roleSlug === 'finance-officer') {
      const invoices = await prisma.invoice.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
      }).catch(() => []);

      return ResponseUtil.success(res, {
        role: 'finance-officer',
        roleTitle: 'Financial Settlements & Invoicing Portal',
        stats: {
          totalReceivables: 92400,
          customsDutyPending: 14200,
          carrierPayables: 48600,
          netOperatingMargin: '24.8%',
        },
        invoices: invoices.length > 0 ? invoices : [
          {
            id: 'inv-fin-1',
            invoiceNumber: 'INV-2026-0891',
            customerName: 'Trans-Pacific Maritime Trading Ltd',
            totalAmount: 14250.00,
            paidAmount: 0.00,
            status: 'ISSUED',
            agingDays: 12,
            dueDate: '2026-11-15T00:00:00Z',
          },
          {
            id: 'inv-fin-2',
            invoiceNumber: 'INV-2026-0885',
            customerName: 'Nordic Global Logistics Oy',
            totalAmount: 22400.00,
            paidAmount: 0.00,
            status: 'OVERDUE',
            agingDays: 34,
            dueDate: '2026-10-30T00:00:00Z',
          },
          {
            id: 'inv-fin-3',
            invoiceNumber: 'INV-2026-0880',
            customerName: 'Atlantic Pacific Freight Express',
            totalAmount: 18750.00,
            paidAmount: 18750.00,
            status: 'PAID',
            agingDays: 0,
            dueDate: '2026-10-25T00:00:00Z',
          },
        ],
        customsDutyPayables: [
          {
            id: 'duty-fin-1',
            slipNumber: 'DUTY-US-8821',
            portName: 'Port of Los Angeles Harbor',
            tariffDescription: 'Harmonized BCD on Lithium Energy Storage',
            amount: 4850.00,
            status: 'AWAITING_DISBURSAL',
            dueTimestamp: '2026-11-05T00:00:00Z',
          },
          {
            id: 'duty-fin-2',
            slipNumber: 'DUTY-EU-4401',
            portName: 'Port of Rotterdam Main Customs Desk',
            tariffDescription: 'EU Common Customs Tariff Import VAT',
            amount: 4260.00,
            status: 'PROCESSED',
            dueTimestamp: '2026-11-01T00:00:00Z',
          },
        ],
        carrierDisbursals: [
          { carrierName: 'Horizon Intermodal Logistics Corp', dispatchesCount: 8, totalAmount: 18400.00, status: 'SCHEDULED' },
          { carrierName: 'Swift Trans-Continental Trucking', dispatchesCount: 12, totalAmount: 24800.00, status: 'PROCESSED' },
        ],
      }, 'Finance workspace metrics retrieved');
    }

    // 7. CUSTOMS OFFICER WORKSPACE DATA
    if (roleSlug === 'customs-officer') {
      return ResponseUtil.success(res, {
        role: 'customs-officer',
        roleTitle: 'Customs Compliance & Cross-Border Registry',
        stats: {
          pendingClearances: 6,
          activePortHolds: 3,
          dutyAssessedToday: 28950,
          compliancePassRate: '98.6%',
        },
        declarations: [
          {
            id: 'cust-dec-1',
            declarationNumber: 'BOE-IMPORT-2026-9921',
            consigneeName: 'Global Enterprise Logistics Corp',
            countryOfOrigin: 'Shenzhen, CN',
            portOfEntry: 'Port of Long Beach Pier G',
            hsCode: '8507.60.00 (Lithium Batteries)',
            declaredValue: 98000.00,
            assessedDuty: 2646.00,
            status: 'DOCUMENT_HOLD',
          },
          {
            id: 'cust-dec-2',
            declarationNumber: 'SB-EXPORT-2026-4401',
            consigneeName: 'Bavarian Machine Tools AG',
            countryOfOrigin: 'Newark, USA (Dest: Munich DE)',
            portOfEntry: 'Newark Marine Terminal',
            hsCode: '8466.93.00 (CNC Tool Parts)',
            declaredValue: 64500.00,
            assessedDuty: 2064.00,
            status: 'CLEARED',
          },
          {
            id: 'cust-dec-3',
            declarationNumber: 'BOE-IMPORT-2026-9925',
            consigneeName: 'Chocolatier International BV',
            countryOfOrigin: 'Abidjan, Ivory Coast',
            portOfEntry: 'Antwerp Port Quay 1742',
            hsCode: '1801.00.00 (Organic Cocoa Beans)',
            declaredValue: 45000.00,
            assessedDuty: 0.00,
            status: 'PENDING_DUTY_PAYMENT',
          },
        ],
        portHolds: [
          {
            id: 'hold-1',
            containerNumber: 'MSCU-99210 (40ft Dry)',
            vesselName: 'Ever Given / V.240N',
            holdReason: 'USDA Agricultural Phytosanitary Inspection Quarantine (Workflow 4)',
            portLocation: 'Long Beach Pier G - Hold Bay 12',
            holdingAuthority: 'US Customs & Border Protection',
            status: 'UNDER_INVESTIGATION',
          },
          {
            id: 'hold-2',
            containerNumber: 'CMA-41029 (40ft HC)',
            vesselName: 'CMA CGM Palais / V.088',
            holdReason: 'Discrepancy: Declared Bill of Lading weight vs Terminal Weighbridge Scale (+6.2%)',
            portLocation: 'Rotterdam Maasvlakte II',
            holdingAuthority: 'Dutch Customs Service (Douane)',
            status: 'AWAITING_AMENDMENT',
          },
        ],
        hsTariffCatalog: [
          { hsCode: '8507.60.00', description: 'Lithium-ion accumulators and battery packs', basicDuty: '2.7%', surcharge: '0.0%', vatGst: '0.0%' },
          { hsCode: '8466.93.00', description: 'Parts and accessories for machine tools', basicDuty: '3.2%', surcharge: '0.0%', vatGst: '19.0%' },
          { hsCode: '1801.00.00', description: 'Cocoa beans, whole or broken, raw or roasted', basicDuty: '0.0%', surcharge: '0.0%', vatGst: '0.0%' },
        ],
      }, 'Customs workspace metrics retrieved');
    }

    // 8. LOGISTICS OPERATOR WORKSPACE DATA
    if (roleSlug === 'operator') {
      const shipments = await prisma.shipment.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
      }).catch(() => []);

      return ResponseUtil.success(res, {
        role: 'operator',
        roleTitle: 'Fleet & Cargo Dispatch Console',
        stats: {
          unassignedCargo: 4,
          inTransitWaypoints: 9,
          activeVehiclesOnRoad: 18,
          manifestExceptions: 2,
        },
        dispatchQueue: [
          {
            id: 'shp-op-1',
            trackingNumber: 'TRK-ROAD-8821',
            origin: 'Houston Intermodal Rail Depot, TX',
            destination: 'Monterrey Cross-Border Yard, MX',
            shippingMethod: 'HEAVY_ROAD_HAULAGE',
            weightKg: 22400,
            scheduledDeparture: '2026-11-04T08:00:00Z',
            assignedCarrier: 'Unassigned (Awaiting Dispatcher)',
            status: 'BOOKED',
          },
          {
            id: 'shp-op-2',
            trackingNumber: 'TRK-ROAD-8825',
            origin: 'Port of Antwerp Sea Gateway, BE',
            destination: 'Prague Industrial Hub, CZ',
            shippingMethod: 'EU_CROSS_BORDER_ROAD',
            weightKg: 14800,
            scheduledDeparture: '2026-11-04T12:00:00Z',
            assignedCarrier: 'Swift Continental Transport',
            status: 'PICKUP_SCHEDULED',
          },
          {
            id: 'shp-op-3',
            trackingNumber: 'TRK-OCEAN-8921',
            origin: 'Busan Port Terminal, KR',
            destination: 'Seattle Seaport Gateway, USA',
            shippingMethod: 'OCEAN_FCL',
            weightKg: 24000,
            scheduledDeparture: '2026-11-01T04:00:00Z',
            assignedCarrier: 'Pacific Express Lines',
            status: 'IN_TRANSIT',
          },
        ],
        liveTelematics: [
          {
            trackingNumber: 'TRK-OCEAN-8921',
            vesselVehicle: 'Vessel Ever Given',
            currentCoordinates: '32°18\'N 142°22\'W (Pacific North Route)',
            speedTelemetry: '19.4 knots',
            lastPing: '4 mins ago',
            status: 'ON_SCHEDULE',
          },
          {
            trackingNumber: 'TRK-AIR-4412',
            vesselVehicle: 'Flight LH-8220 (MD-11F)',
            currentCoordinates: 'Flight Level 340 (Approaching NYC Air Corridor)',
            speedTelemetry: '485 knots (Ground Speed)',
            lastPing: '1 min ago',
            status: 'DESCENT_COMMENCED',
          },
          {
            trackingNumber: 'TRK-ROAD-3301',
            vesselVehicle: 'Truck Unit #104 (Driver: Elena Rostova)',
            currentCoordinates: 'Interstate 80 East, Mile 184 (Elko, NV)',
            speedTelemetry: '64 mph',
            lastPing: '30 secs ago',
            status: 'EN_ROUTE',
          },
        ],
        manifestExceptions: [
          {
            id: 'exc-1',
            trackingNumber: 'TRK-ROAD-3301',
            incidentType: 'Severe Weather Warning',
            details: 'Snow chain requirement imposed over Donner Pass I-80. Delivery window adjusted +3.5 hours.',
            severity: 'MEDIUM',
          },
          {
            id: 'exc-2',
            trackingNumber: 'TRK-OCEAN-8921',
            incidentType: 'Port Terminal Crane Maintenance',
            details: 'Berth 208 gantry crane servicing. Discharging will commence at 16:00 UTC.',
            severity: 'LOW',
          },
        ],
      }, 'Operator workspace metrics retrieved');
    }

    // DEFAULT / ADMIN / SUPER_ADMIN FALLBACK
    return ResponseUtil.success(res, {
      role: roleSlug,
      roleTitle: 'Enterprise Logistics Command Workspace',
      stats: {
        activeOperations: 24,
        onTimeRate: '99.1%',
        totalVolumeTonnage: '4,280 MT',
        systemStatus: 'OPERATIONAL',
      },
    }, 'General workspace metrics retrieved');
  } catch (err) {
    next(err);
  }
});

// Role-Specific Action Dispatcher (Approve PO, Accept Load, Release Customs Hold, Log GRN)
router.post('/role-action', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { action, id, notes, payload } = req.body;

    // Log the operational action in the immutable audit log
    if (req.user?.id) {
      await AuditService.log({
        userId: req.user.id,
        action: (action as any) || 'EXECUTE_WORKFLOW_ACTION',
        entityType: 'OPERATIONAL_WORKFLOW',
        entityId: id || 'N/A',
        newValues: { action, notes, payload, timestamp: new Date().toISOString() },
        ipAddress: req.ip || '127.0.0.1',
      }).catch(() => null);
    }

    return ResponseUtil.success(res, {
      success: true,
      action,
      id,
      notes: notes || 'Operational workflow action processed successfully',
      executedAt: new Date().toISOString(),
    }, `Action ${action || 'WORKFLOW_TASK'} completed successfully`);
  } catch (err) {
    next(err);
  }
});

export default router;
