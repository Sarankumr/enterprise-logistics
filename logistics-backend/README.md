# Enterprise Logistics Management Platform - Backend API Service

Scalable, multi-modal logistics, international trade, and procurement backend built with Node.js, TypeScript, Express, Prisma ORM, PostgreSQL, Redis, BullMQ, and Swagger/OpenAPI.

## Features
- **Multi-Modal Logistics**: Ocean Container (FCL/LCL), Air Cargo (AWB), Parcel & Courier.
- **Cross-Border Trade**: Customs Declarations, HS Codes, Tariffs, Import/Export clearance.
- **Procurement & PO Lifecycle**: PR to RFQ, Quotation comparison, PO Approval workflow, Goods Received Notes (GRN).
- **10 Enterprise User Roles**: Super Admin, Admin, Vendor, Supplier, Customer, Logistics Operator, Warehouse Manager, Procurement Manager, Finance Manager, Import/Export Manager.
- **Centralized Document Management**: 18 document types with workflow approvals, versioning, and status auditing.
- **Billing & Finance**: Multi-currency invoicing, duties, handling charges, and payment tracking.
- **Asynchronous Processing**: BullMQ job queues for email dispatches, webhook ingestion, and real-time checkpoint telemetry.

## Quickstart

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Run database migrations & seed enterprise data
npx prisma migrate dev --name init
npx prisma db seed

# 4. Start development server
npm run dev
```

API Documentation will be live at: `http://localhost:5000/api/docs`

