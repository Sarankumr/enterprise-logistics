# Enterprise Logistics Management Platform - Frontend Application

Modern, enterprise-grade Next.js (App Router) user interface powered by React 18, TypeScript, Material UI (MUI v5), Redux Toolkit, and RTK Query.

## Features
- **All 10 User Role Workspaces**: Super Admin, Admin, Vendor, Supplier, Customer, Logistics Operator, Warehouse Manager, Procurement Manager, Finance Manager, Import/Export Manager.
- **Centralized Design System**: 24 reusable custom components located in `src/components/common/` using unified palette tokens, typography, and elevation.
- **RTK Query Architecture**: Mutex-driven automatic JWT refresh on 401s, centralized tags, and granular cache invalidation across all domains.
- **Multi-Modal Shipment Wizards**: 4-step booking flow for ocean containers (FCL/LCL), air cargo, and parcels.
- **End-to-End Live Tracking**: Real-time status checkpoints with GPS telemetry and milestone history.
- **Procurement & PO Lifecycle**: Requisition to RFQ, multi-supplier quotation comparison, PO approval workflow, and GRN inspection.
- **Centralized Document Vault**: Bills of Lading, AWBs, Customs Declarations, and Commercial Invoices with reviewer approvals and PDF downloads.

## Quickstart

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local

# 3. Start development server
npm run dev
```

Open `http://localhost:3000` in your browser.
Default demo credentials are prefilled on the `/login` screen for every role (Password: `LogisticsPass2026!`).

