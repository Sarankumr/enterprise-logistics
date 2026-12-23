import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Enterprise Logistics Platform database seeding...');

  const passwordHash = await bcrypt.hash('LogisticsPass2026!', 10);

  // 1. Roles & Permissions Seed
  const rolesList = [
    { name: 'SUPER_ADMIN', displayName: 'Super Administrator', desc: 'Full unrestricted system access' },
    { name: 'ADMIN', displayName: 'System Administrator', desc: 'Enterprise management and operations' },
    { name: 'VENDOR', displayName: 'Logistics Vendor', desc: '3PL vendor partner managing freight and fleet' },
    { name: 'SUPPLIER', displayName: 'Material Supplier', desc: 'Product supplier submitting quotes and handling POs' },
    { name: 'CUSTOMER', displayName: 'Shipper / Customer', desc: 'Client booking shipments and tracking cargo' },
    { name: 'LOGISTICS_OPERATOR', displayName: 'Logistics Dispatcher', desc: 'Fleet routing and carrier dispatching' },
    { name: 'WAREHOUSE_MANAGER', displayName: 'Warehouse Manager', desc: 'Inventory handling, GRN, and stock audits' },
    { name: 'PROCUREMENT_MANAGER', displayName: 'Procurement Manager', desc: 'RFQ, vendor comparison, PO approvals' },
    { name: 'FINANCE_MANAGER', displayName: 'Finance & Billing Manager', desc: 'Invoices, duty calculations, and settlements' },
    { name: 'IMPORT_EXPORT_MANAGER', displayName: 'Customs & Trade Compliance', desc: 'HS codes, permits, and cross-border trade' },
  ];

  const createdRoles: Record<string, any> = {};
  for (const r of rolesList) {
    const role = await prisma.role.upsert({
      where: { name: r.name as any },
      update: {},
      create: {
        name: r.name as any,
        displayName: r.displayName,
        description: r.desc,
      },
    });
    createdRoles[r.name] = role;
  }
  console.log('✅ 10 User Roles configured.');

  // 2. Subscription Plans
  const plans = [
    {
      name: 'Starter Free',
      tier: 'FREE',
      monthlyPrice: 0.0,
      yearlyPrice: 0.0,
      maxUsers: 2,
      maxShipmentsPerMonth: 15,
      maxStorageGb: 5,
      features: ['basic_tracking', 'up_to_15_shipments', 'standard_support'],
    },
    {
      name: 'Basic Carrier',
      tier: 'BASIC',
      monthlyPrice: 199.0,
      yearlyPrice: 1990.0,
      maxUsers: 10,
      maxShipmentsPerMonth: 250,
      maxStorageGb: 50,
      features: ['container_tracking', 'automated_labels', 'email_alerts', 'standard_reports'],
    },
    {
      name: 'Professional Logistics',
      tier: 'PROFESSIONAL',
      monthlyPrice: 599.0,
      yearlyPrice: 5990.0,
      maxUsers: 50,
      maxShipmentsPerMonth: 2000,
      maxStorageGb: 250,
      features: ['customs_clearance_tools', 'awb_generation', 'multi_warehouse_sync', 'api_access', 'priority_support'],
      isPopular: true,
    },
    {
      name: 'Enterprise Global Fleet',
      tier: 'ENTERPRISE',
      monthlyPrice: 1499.0,
      yearlyPrice: 14990.0,
      maxUsers: 500,
      maxShipmentsPerMonth: 50000,
      maxStorageGb: 2000,
      features: ['unlimited_shipments', 'dedicated_account_manager', 'iot_telemetry', 'automated_customs_filing', 'custom_sla'],
    },
  ];

  const createdPlans: Record<string, any> = {};
  for (const p of plans) {
    const plan = await prisma.subscriptionPlan.upsert({
      where: { tier: p.tier as any },
      update: {},
      create: {
        name: p.name,
        tier: p.tier as any,
        monthlyPrice: p.monthlyPrice,
        yearlyPrice: p.yearlyPrice,
        maxUsers: p.maxUsers,
        maxShipmentsPerMonth: p.maxShipmentsPerMonth,
        maxStorageGb: p.maxStorageGb,
        features: p.features,
        isPopular: p.isPopular || false,
      },
    });
    createdPlans[p.tier] = plan;
  }
  console.log('✅ Subscription plans seeded.');

  // 3. Seed Users for each of the 10 roles
  const usersToSeed = [
    { email: 'superadmin@logistics.io', first: 'Alexander', last: 'Vance', role: 'SUPER_ADMIN' },
    { email: 'admin@logistics.io', first: 'Marcus', last: 'Sterling', role: 'ADMIN' },
    { email: 'vendor@logistics.io', first: 'Apex', last: 'Freightways', role: 'VENDOR' },
    { email: 'supplier@logistics.io', first: 'Pacific', last: 'Components', role: 'SUPPLIER' },
    { email: 'customer@logistics.io', first: 'Global', last: 'Retail Corp', role: 'CUSTOMER' },
    { email: 'operator@logistics.io', first: 'Elena', last: 'Rostova', role: 'LOGISTICS_OPERATOR' },
    { email: 'warehouse@logistics.io', first: 'David', last: 'Miller', role: 'WAREHOUSE_MANAGER' },
    { email: 'procurement@logistics.io', first: 'Samantha', last: 'Chen', role: 'PROCUREMENT_MANAGER' },
    { email: 'finance@logistics.io', first: 'Jonathan', last: 'Banks', role: 'FINANCE_MANAGER' },
    { email: 'customs@logistics.io', first: 'Claire', last: 'Dubois', role: 'IMPORT_EXPORT_MANAGER' },
  ];

  const seededUsers: Record<string, any> = {};
  for (const u of usersToSeed) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        passwordHash,
        firstName: u.first,
        lastName: u.last,
        isEmailVerified: true,
        status: 'ACTIVE',
        userRoles: {
          create: {
            roleId: createdRoles[u.role].id,
          },
        },
      },
    });
    seededUsers[u.role] = user;
  }
  console.log('✅ 10 Primary Role Accounts seeded.');

  // 4. Create Vendor Profile & Active Subscription
  const vendorUser = seededUsers['VENDOR'];
  const vendor = await prisma.vendor.upsert({
    where: { userId: vendorUser.id },
    update: {},
    create: {
      userId: vendorUser.id,
      companyName: 'Apex Global Freightways LLC',
      tradeName: 'Apex Logistics',
      businessRegistrationNumber: 'US-DEL-984321',
      taxIdentificationNumber: 'EIN-84-9382101',
      vatGstNumber: 'USVAT849382',
      industry: 'Ocean & Intermodal Freight',
      website: 'https://apexlogistics.example.com',
      contactEmail: 'dispatch@apexlogistics.io',
      contactPhone: '+1-555-0144',
      status: 'APPROVED',
      billingAddress: '450 Maritime Boulevard',
      city: 'Jersey City',
      stateProvince: 'NJ',
      countryCode: 'US',
      postalCode: '07302',
      subscription: {
        create: {
          planId: createdPlans['PROFESSIONAL'].id,
          status: 'ACTIVE',
          billingCycle: 'YEARLY',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          shipmentsCountCurrentPeriod: 142,
        },
      },
    },
  });

  // 5. Create Customer Profile & Addresses
  const customerUser = seededUsers['CUSTOMER'];
  const customer = await prisma.customer.upsert({
    where: { userId: customerUser.id },
    update: {},
    create: {
      userId: customerUser.id,
      accountType: 'BUSINESS',
      companyName: 'Global Omnichannel Retail Inc.',
      taxId: 'US-TAX-552019',
      creditLimit: 50000.0,
      isVerified: true,
      addresses: {
        create: [
          {
            label: 'Main Distribution Center',
            addressType: 'BOTH',
            contactPerson: 'Sarah Jenkins',
            contactPhone: '+1-555-0182',
            streetLine1: '888 Commerce Parkway, Suite 100',
            city: 'Dallas',
            stateProvince: 'TX',
            countryCode: 'US',
            postalCode: '75201',
            isDefault: true,
          },
          {
            label: 'European Hub Rotterdam',
            addressType: 'SHIPPING',
            contactPerson: 'Lars van der Beek',
            contactPhone: '+31-10-555-0199',
            streetLine1: 'Havenlaan 42',
            city: 'Rotterdam',
            stateProvince: 'South Holland',
            countryCode: 'NL',
            postalCode: '3011 AD',
          },
        ],
      },
    },
  });

  // 6. Create Supplier Profile & Products
  const supplierUser = seededUsers['SUPPLIER'];
  const supplier = await prisma.supplier.upsert({
    where: { userId: supplierUser.id },
    update: {},
    create: {
      userId: supplierUser.id,
      companyName: 'Pacific Components & Hardware Co.',
      taxRegistrationNumber: 'SG-UEN-20239102A',
      countryCode: 'SG',
      city: 'Singapore',
      address: '15 Jurong Industrial Ave, #04-12',
      contactName: 'Wei Zhang',
      contactEmail: 'orders@pacificcomponents.io',
      contactPhone: '+65-6789-0123',
      category: 'Electronics & Hardware',
      ratingScore: 4.85,
      paymentTermsDays: 30,
    },
  });

  // 7. Warehouses
  const warehouses = [
    {
      code: 'WH-JFK-01',
      name: 'New York JFK International Air Hub',
      type: 'BONDED',
      addressLine: '145 Cargo Area North, JFK Airport',
      city: 'Jamaica',
      stateProvince: 'NY',
      countryCode: 'US',
      postalCode: '11430',
      totalCapacityCbm: 40000.0,
      utilizedCapacityCbm: 18500.0,
      vendorId: vendor.id,
    },
    {
      code: 'WH-RTM-02',
      name: 'Rotterdam Europort Terminal Hub',
      type: 'TRANSIT',
      addressLine: 'Maasvlakte 2, Port of Rotterdam',
      city: 'Rotterdam',
      stateProvince: 'South Holland',
      countryCode: 'NL',
      postalCode: '3199 LK',
      totalCapacityCbm: 85000.0,
      utilizedCapacityCbm: 42000.0,
      vendorId: vendor.id,
    },
  ];

  const createdWarehouses: any[] = [];
  for (const wh of warehouses) {
    const item = await prisma.warehouse.upsert({
      where: { code: wh.code },
      update: {},
      create: wh,
    });
    createdWarehouses.push(item);
  }

  // 8. Product Categories and Products
  const cat = await prisma.productCategory.upsert({
    where: { name: 'Industrial Electronics' },
    update: {},
    create: {
      name: 'Industrial Electronics',
      description: 'Microcontrollers, telematics sensors, and IoT gateways',
    },
  });

  const products = [
    {
      sku: 'SKU-IOT-GATEWAY-X1',
      name: 'Logistics IoT GPS Telemetry Gateway',
      description: 'Solar-powered real-time container tracking device with 4G fallback',
      hsCode: '8517.62.00',
      weightKg: 0.85,
      costPrice: 45.0,
      sellingPrice: 120.0,
      categoryId: cat.id,
    },
    {
      sku: 'SKU-TEMP-LOGGER-PRO',
      name: 'Cold-Chain Cryo Temperature Logger',
      description: 'NFC Bluetooth pharmaceutical cold chain sensor',
      hsCode: '9025.19.80',
      weightKg: 0.15,
      costPrice: 18.0,
      sellingPrice: 49.0,
      categoryId: cat.id,
    },
  ];

  const createdProducts: any[] = [];
  for (const p of products) {
    const prod = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: p,
    });
    createdProducts.push(prod);

    // Add inventory
    await prisma.inventoryItem.upsert({
      where: {
        warehouseId_productId_batchNumber: {
          warehouseId: createdWarehouses[0].id,
          productId: prod.id,
          batchNumber: 'LOT-2026-B1',
        },
      },
      update: {},
      create: {
        warehouseId: createdWarehouses[0].id,
        productId: prod.id,
        batchNumber: 'LOT-2026-B1',
        aisleLocation: 'A-04-12',
        quantityOnHand: 450,
        quantityAvailable: 420,
        quantityReserved: 30,
        reorderThreshold: 50,
      },
    });
  }

  // 9. Multi-Modal Shipments
  // A. Ocean Container Shipment (FCL)
  const oceanShipment = await prisma.shipment.upsert({
    where: { trackingNumber: 'TRK-OCN-9021482' },
    update: {},
    create: {
      trackingNumber: 'TRK-OCN-9021482',
      bookingReference: 'BKG-OCN-481920',
      shippingMethod: 'CONTAINER_FCL',
      status: 'IN_TRANSIT',
      vendorId: vendor.id,
      customerId: customer.id,
      createdByUserId: seededUsers['CUSTOMER'].id,
      originCountry: 'CN',
      originCity: 'Shanghai',
      originAddress: 'Port of Shanghai Terminal 4',
      destinationCountry: 'US',
      destinationCity: 'Los Angeles',
      destinationAddress: 'Port of Long Beach Pier J',
      totalWeightKg: 18400.0,
      totalVolumeCbm: 68.0,
      declaredValue: 125000.0,
      currency: 'USD',
      shippingCost: 4850.0,
      customsDutyCost: 3100.0,
      insuranceCost: 450.0,
      containerShipment: {
        create: {
          containerNumber: 'MSCU8942104',
          containerType: 'DRY_40FT',
          sealNumber: 'SEAL-SH-99201',
          vesselName: 'MSC Isabella',
          voyageNumber: 'VOY-2604E',
          portOfLoading: 'Port of Shanghai (CNSHA)',
          portOfDischarge: 'Port of Long Beach (USLGB)',
          carrierLine: 'Mediterranean Shipping Company (MSC)',
          billOfLadingNumber: 'BL-MSC-981203',
        },
      },
      importDeclaration: {
        create: {
          entryNumber: 'CBP-ENTRY-2026-8812',
          portOfEntry: 'USLGB',
          customsBrokerName: 'Expeditors International',
          hsCodePrimary: '8517.62.00',
          commercialValue: 125000.0,
          dutyPayable: 3100.0,
          vatPayable: 0.0,
          isClearanceGranted: true,
          clearanceGrantedAt: new Date(),
        },
      },
      checkpoints: {
        create: [
          {
            status: 'BOOKING_CREATED',
            location: 'Shanghai, China',
            countryCode: 'CN',
            description: 'Container booking confirmed with MSC carrier line',
            timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
          },
          {
            status: 'RECEIVED_AT_WAREHOUSE',
            location: 'Shanghai CFS Depot',
            countryCode: 'CN',
            description: 'Container sealed and received at terminal stack',
            timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          },
          {
            status: 'DEPARTED_FROM_ORIGIN',
            location: 'Port of Shanghai',
            countryCode: 'CN',
            description: 'Vessel MSC Isabella departed for Pacific transit',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
          {
            status: 'IN_TRANSIT',
            location: 'North Pacific Ocean (32.4°N, 165.2°E)',
            countryCode: 'PACIFIC',
            description: 'In mid-ocean transit on schedule',
            timestamp: new Date(),
          },
        ],
      },
    },
  });

  // B. Air Cargo Shipment
  const airShipment = await prisma.shipment.upsert({
    where: { trackingNumber: 'TRK-AIR-7820145' },
    update: {},
    create: {
      trackingNumber: 'TRK-AIR-7820145',
      bookingReference: 'BKG-AIR-194028',
      shippingMethod: 'AIR_CARGO',
      status: 'CUSTOMS_CLEARANCE',
      vendorId: vendor.id,
      customerId: customer.id,
      createdByUserId: seededUsers['CUSTOMER'].id,
      originCountry: 'AE',
      originCity: 'Dubai',
      originAddress: 'Dubai World Central Cargo Gate 2',
      destinationCountry: 'US',
      destinationCity: 'New York',
      destinationAddress: 'JFK Building 151 Air Cargo Center',
      totalWeightKg: 1250.0,
      totalVolumeCbm: 6.5,
      declaredValue: 48000.0,
      currency: 'USD',
      shippingCost: 3400.0,
      airCargoShipment: {
        create: {
          airWaybillNumber: '176-92810482',
          airlineName: 'Emirates SkyCargo',
          flightNumber: 'EK-9204',
          originAirportCode: 'DXB',
          destinationAirportCode: 'JFK',
          chargeableWeightKg: 1250.0,
        },
      },
      checkpoints: {
        create: [
          {
            status: 'BOOKING_CREATED',
            location: 'Dubai Airport DXB',
            countryCode: 'AE',
            description: 'Air Waybill issued and space reserved on flight EK-9204',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
          {
            status: 'DEPARTED_FROM_ORIGIN',
            location: 'Dubai International (DXB)',
            countryCode: 'AE',
            description: 'Flight EK-9204 departed DXB',
            timestamp: new Date(Date.now() - 14 * 60 * 60 * 1000),
          },
          {
            status: 'ARRIVED_AT_DESTINATION',
            location: 'New York JFK Airport',
            countryCode: 'US',
            description: 'Aircraft arrived JFK, cargo transferred to customs hold',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
          },
          {
            status: 'CUSTOMS_CLEARANCE',
            location: 'US Customs & Border Protection JFK',
            countryCode: 'US',
            description: 'Customs declaration in process with import inspection',
            timestamp: new Date(),
          },
        ],
      },
    },
  });

  // C. Parcel Courier Shipment
  const parcelShipment = await prisma.shipment.upsert({
    where: { trackingNumber: 'TRK-PCL-3392108' },
    update: {},
    create: {
      trackingNumber: 'TRK-PCL-3392108',
      bookingReference: 'BKG-PCL-892104',
      shippingMethod: 'PARCEL_COURIER',
      status: 'OUT_FOR_DELIVERY',
      vendorId: vendor.id,
      customerId: customer.id,
      createdByUserId: seededUsers['CUSTOMER'].id,
      originCountry: 'US',
      originCity: 'Dallas',
      originAddress: '888 Commerce Parkway',
      destinationCountry: 'US',
      destinationCity: 'Austin',
      destinationAddress: '1200 Congress Avenue',
      totalWeightKg: 4.8,
      totalVolumeCbm: 0.02,
      declaredValue: 450.0,
      currency: 'USD',
      shippingCost: 38.5,
      parcelShipment: {
        create: {
          courierPartner: 'DHL Express',
          waybillNumber: 'DHL-849201948',
          packageClassification: 'PARCEL_STANDARD',
          numberOfPieces: 1,
          signatureRequired: true,
          recipientName: 'Robert Vance',
          recipientPhone: '+1-512-555-0144',
        },
      },
      checkpoints: {
        create: [
          {
            status: 'PICKED_UP',
            location: 'Dallas, TX',
            countryCode: 'US',
            description: 'Courier picked up package from shipper',
            timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000),
          },
          {
            status: 'RECEIVED_AT_WAREHOUSE',
            location: 'Austin Regional Sort Facility',
            countryCode: 'US',
            description: 'Scanned at destination sorting facility',
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
          },
          {
            status: 'OUT_FOR_DELIVERY',
            location: 'Austin Downtown Depot',
            countryCode: 'US',
            description: 'Package onboard courier vehicle for final delivery',
            timestamp: new Date(),
          },
        ],
      },
    },
  });

  // 10. Purchase Order Lifecycle
  const po = await prisma.purchaseOrder.upsert({
    where: { poNumber: 'PO-2026-104928' },
    update: {},
    create: {
      poNumber: 'PO-2026-104928',
      supplierId: supplier.id,
      createdByUserId: seededUsers['PROCUREMENT_MANAGER'].id,
      approvedByUserId: seededUsers['PROCUREMENT_MANAGER'].id,
      expectedDeliveryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: 'APPROVED',
      subtotalAmount: 9000.0,
      taxAmount: 450.0,
      totalAmount: 9450.0,
      currency: 'USD',
      shippingAddress: '145 Cargo Area North, JFK Airport, Jamaica, NY',
      billingAddress: '450 Maritime Boulevard, Jersey City, NJ',
      notes: 'Urgent restocking for Q4 container IoT tracking units',
      items: {
        create: [
          {
            productId: createdProducts[0].id,
            quantityOrdered: 200,
            quantityReceived: 0,
            unitPrice: 45.0,
            totalPrice: 9000.0,
          },
        ],
      },
      auditTrail: {
        create: [
          {
            action: 'CREATED',
            performedByUserId: seededUsers['PROCUREMENT_MANAGER'].id,
            newStatus: 'PENDING_APPROVAL',
            comment: 'PO generated from approved requisition PR-98210',
          },
          {
            action: 'APPROVED',
            performedByUserId: seededUsers['PROCUREMENT_MANAGER'].id,
            previousStatus: 'PENDING_APPROVAL',
            newStatus: 'APPROVED',
            comment: 'Approved by Senior Procurement Manager',
          },
        ],
      },
    },
  });

  // 11. Centralized Documents
  const documents = [
    {
      documentNumber: 'DOC-BL-981203',
      title: 'Ocean Bill of Lading - MSC Isabella',
      documentType: 'BILL_OF_LADING',
      documentStatus: 'APPROVED',
      fileName: 'BL-MSC-981203.pdf',
      fileUrl: '/uploads/sample-bill-of-lading.pdf',
      fileSize: 428000,
      shipmentId: oceanShipment.id,
    },
    {
      documentNumber: 'DOC-CI-481920',
      title: 'Commercial Customs Invoice',
      documentType: 'COMMERCIAL_INVOICE',
      documentStatus: 'APPROVED',
      fileName: 'Commercial-Invoice-481920.pdf',
      fileUrl: '/uploads/sample-commercial-invoice.pdf',
      fileSize: 185000,
      shipmentId: oceanShipment.id,
    },
    {
      documentNumber: 'DOC-AWB-176928',
      title: 'Emirates SkyCargo Air Waybill',
      documentType: 'AIR_WAYBILL',
      documentStatus: 'APPROVED',
      fileName: 'AWB-176-92810482.pdf',
      fileUrl: '/uploads/sample-awb.pdf',
      fileSize: 220000,
      shipmentId: airShipment.id,
    },
    {
      documentNumber: 'DOC-PO-104928',
      title: 'Purchase Order Contract PO-2026-104928',
      documentType: 'PURCHASE_ORDER',
      documentStatus: 'APPROVED',
      fileName: 'PO-2026-104928.pdf',
      fileUrl: '/uploads/sample-po.pdf',
      fileSize: 310000,
      purchaseOrderId: po.id,
    },
    {
      documentNumber: 'DOC-COO-98120',
      title: 'Certificate of Origin (Form E)',
      documentType: 'CERTIFICATE_OF_ORIGIN',
      documentStatus: 'UNDER_REVIEW',
      fileName: 'COO-Form-E.pdf',
      fileUrl: '/uploads/sample-certificate-origin.pdf',
      fileSize: 154000,
      shipmentId: oceanShipment.id,
    },
  ];

  for (const doc of documents) {
    await prisma.document.upsert({
      where: { documentNumber: doc.documentNumber },
      update: {},
      create: doc as any,
    });
  }

  // 12. Billing Invoices
  await prisma.invoice.upsert({
    where: { invoiceNumber: 'INV-2026-88192' },
    update: {},
    create: {
      invoiceNumber: 'INV-2026-88192',
      customerId: customer.id,
      shipmentId: oceanShipment.id,
      invoiceType: 'FREIGHT_INVOICE',
      status: 'PAID',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      currency: 'USD',
      subtotalAmount: 4850.0,
      taxRatePercent: 5.0,
      taxAmount: 242.5,
      totalAmount: 5092.5,
      paidAmount: 5092.5,
      paidAt: new Date(),
      items: {
        create: [
          { description: 'FCL Ocean Freight (Shanghai to Long Beach)', quantity: 1, unitPrice: 4200.0, amount: 4200.0 },
          { description: 'Port Security & Bunker Adjustment Factor (BAF)', quantity: 1, unitPrice: 650.0, amount: 650.0 },
        ],
      },
      payments: {
        create: {
          transactionRef: 'TXN-BANK-992018',
          paymentMethod: 'BANK_TRANSFER',
          amount: 5092.5,
          status: 'COMPLETED',
        },
      },
    },
  });

  // 13. System Notifications
  await prisma.notification.create({
    data: {
      userId: seededUsers['SUPER_ADMIN'].id,
      title: 'Global Fleet Dispatch Operational',
      message: 'All multi-modal logistics services initialized with active monitoring.',
      channel: 'IN_APP',
      type: 'SYSTEM',
    },
  });

  console.log('🎉 Enterprise Logistics database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

