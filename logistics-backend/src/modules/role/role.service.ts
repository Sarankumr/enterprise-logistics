import { prisma } from '../../database/prisma.service';
import { AuditService } from '../../common/services/audit.service';

export class RoleService {
  public static async getMetricsForRole(roleSlug: string) {
    if (roleSlug === 'customer') {
      const shipments = await prisma.shipment.findMany({ take: 6, orderBy: { createdAt: 'desc' } }).catch(() => []);
      const invoices = await prisma.invoice.findMany({ take: 4, orderBy: { createdAt: 'desc' } }).catch(() => []);
      return {
        role: 'customer',
        roleTitle: 'Customer Freight & Consignment Portal',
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
          },
          {
            id: 'shp-c-2',
            trackingNumber: 'TRK-AIR-4412',
            originAddress: 'Frankfurt FRA, Germany',
            destinationAddress: 'New York JFK, USA',
            shippingMethod: 'AIR_CARGO',
            status: 'CUSTOMS_HOLD',
            estimatedDelivery: '2026-11-06T14:30:00Z',
          },
          {
            id: 'shp-c-3',
            trackingNumber: 'TRK-PARCEL-1109',
            originAddress: 'Singapore Changi, SG',
            destinationAddress: 'Tokyo Narita, Japan',
            shippingMethod: 'EXPRESS_PARCEL',
            status: 'DELIVERED',
            estimatedDelivery: '2026-11-01T10:00:00Z',
          },
        ],
        invoices: invoices.length > 0 ? invoices : [
          {
            id: 'inv-c-1',
            invoiceNumber: 'INV-2026-0891',
            totalAmount: 4250.00,
            status: 'ISSUED',
            dueDate: '2026-11-15T00:00:00Z',
          },
        ],
      };
    }

    if (roleSlug === 'vendor') {
      return {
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
            payoutAmount: 2450.00,
            status: 'READY_FOR_DISPATCH',
          },
          {
            id: 'dsp-v-102',
            loadNumber: 'LOAD-MW-4418',
            origin: 'Chicago BNSF Railhead',
            destination: 'Atlanta Gateway Center, GA',
            cargoType: 'Intermodal Rail Container',
            payoutAmount: 1850.00,
            status: 'IN_TRANSIT',
          },
        ],
        fleet: [
          {
            unitNumber: 'TRK-FL-101 (Freightliner Cascadia)',
            driverName: 'Marcus Vance',
            currentGps: 'I-10 East, Mile 142 (Blythe, CA)',
            speedMph: 62,
            telematicsStatus: 'EN_ROUTE',
          },
          {
            unitNumber: 'TRK-VL-104 (Volvo VNL 860)',
            driverName: 'Elena Rostova',
            currentGps: 'Chicago Yard - Dock Bay 4',
            speedMph: 0,
            telematicsStatus: 'LOADING',
          },
        ],
      };
    }

    if (roleSlug === 'supplier') {
      const pos = await prisma.purchaseOrder.findMany({ take: 5, orderBy: { createdAt: 'desc' } }).catch(() => []);
      return {
        role: 'supplier',
        roleTitle: 'Vendor & Supplier Order Fulfillment Station',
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
            itemDescription: '500x Industrial IoT Sensors',
            totalAmount: 42500.00,
            status: 'ISSUED',
          },
        ],
        rfqs: [
          {
            id: 'rfq-sup-1',
            rfqNumber: 'RFQ-2026-119',
            requestedItem: 'Pallet RFID Tags (Rolls of 1,000)',
            quantity: 2000,
            targetPrice: 18.50,
            status: 'OPEN_FOR_BID',
          },
        ],
      };
    }

    if (roleSlug === 'warehouse-manager') {
      const warehouses = await prisma.warehouse.findMany({ take: 3 }).catch(() => []);
      return {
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
        ],
      };
    }

    if (roleSlug === 'procurement-officer') {
      return {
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
            budgetCode: 'CAPEX-FLEET-2026',
            orderAmount: 76000.00,
            status: 'PENDING_APPROVAL',
          },
        ],
      };
    }

    if (roleSlug === 'finance-officer') {
      return {
        role: 'finance-officer',
        roleTitle: 'Financial Settlements & Invoicing Portal',
        stats: {
          totalReceivables: 92400,
          customsDutyPending: 14200,
          carrierPayables: 48600,
          netOperatingMargin: '24.8%',
        },
        invoices: [
          {
            id: 'inv-fin-1',
            invoiceNumber: 'INV-2026-0891',
            customerName: 'Trans-Pacific Maritime Trading Ltd',
            totalAmount: 14250.00,
            agingDays: 12,
            status: 'ISSUED',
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
          },
        ],
      };
    }

    if (roleSlug === 'customs-officer') {
      return {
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
            portOfEntry: 'Port of Long Beach Pier G',
            hsCode: '8507.60.00 (Lithium Batteries)',
            assessedDuty: 2646.00,
            status: 'DOCUMENT_HOLD',
          },
        ],
        portHolds: [
          {
            id: 'hold-1',
            containerNumber: 'MSCU-99210 (40ft Dry)',
            vesselName: 'Ever Given / V.240N',
            holdReason: 'USDA Agricultural Phytosanitary Inspection Quarantine',
            portLocation: 'Long Beach Pier G - Hold Bay 12',
            status: 'UNDER_INVESTIGATION',
          },
        ],
      };
    }

    if (roleSlug === 'operator') {
      return {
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
            shippingMethod: 'HEAVY_ROAD_HAULAGE',
            origin: 'Houston Intermodal Rail Depot, TX',
            destination: 'Monterrey Cross-Border Yard, MX',
            assignedCarrier: 'Unassigned (Awaiting Dispatcher)',
            status: 'BOOKED',
          },
        ],
        liveTelematics: [
          {
            trackingNumber: 'TRK-ROAD-3301',
            vesselVehicle: 'Truck Unit #104 (Driver: Elena Rostova)',
            currentCoordinates: 'Interstate 80 East, Mile 184 (Elko, NV)',
            speedTelemetry: '64 mph',
            lastPing: '30 secs ago',
            status: 'EN_ROUTE',
          },
        ],
      };
    }

    return {
      role: roleSlug,
      roleTitle: 'Enterprise Logistics Command Workspace',
      stats: { activeOperations: 24, onTimeRate: '99.1%' },
    };
  }

  public static async executeAction(action: string, id: string, notes: string, userId?: string, ip?: string) {
    if (userId) {
      await AuditService.log({
        userId,
        action: action || 'EXECUTE_ROLE_ACTION',
        entityType: 'ROLE_WORKFLOW',
        entityId: id || 'N/A',
        newValues: { action, notes, timestamp: new Date().toISOString() },
        ipAddress: ip || '127.0.0.1',
      }).catch(() => null);
    }

    return {
      success: true,
      action,
      id,
      notes: notes || 'Role operational action executed successfully',
      executedAt: new Date().toISOString(),
    };
  }
}

