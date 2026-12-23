# Enterprise Logistics Management Platform - Comprehensive Technical Specification

**Author:** DeepMind Advanced Agentic Engineering Team  
**Architecture Classification:** Enterprise Multi-Tenant Distributed Logistics & Global Supply Chain  
**Version:** 1.0.0 Production Blueprint  

---

## Executive Summary

The **Enterprise Logistics Management Platform** is an enterprise-tier logistics and supply chain operating system. It bridges cross-border ocean freight, air cargo, parcel couriers, multi-warehouse inventory, procurement workflows, automated customs compliance, and real-time shipment telematics.

The platform is partitioned into two completely independent, decoupled codebases:
1. **Frontend Application (`logistics-frontend`)**: Next.js 14 (App Router), React 18, TypeScript, Material UI (MUI v5), Redux Toolkit, and RTK Query with centralized design tokens and 24 reusable enterprise components.
2. **Backend Application (`logistics-backend`)**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Redis, BullMQ async queues, and Swagger/OpenAPI documentation.

---

## 1. System Topology & Architecture

- **Multi-Modal Transportation**: Ocean Container FCL/LCL, Air Cargo (AWB), Parcel & Last-Mile Courier.
- **Customs & Trade Compliance**: Automated HS Code classification, import entry declarations, export shipping bills, certificates of origin, and duty/tax calculators.
- **Procurement & PO Lifecycle**: Multi-supplier RFQ quotation comparison, PO generation, multi-stage approval workflows, and Goods Received Note (GRN) matching.
- **Centralized Document Vault**: Storage, versioning, status auditing, and PDF downloads for 18 international trade document types.
- **Real-Time Telemetry Tracking**: Geolocation coordinates, milestone checkpoints, carrier webhooks, and public tracking timeline lookups.
- **Finance & Multi-Currency Billing**: Freight charge calculation, storage demurrage, VAT/GST duties, payment gateway integration, and revenue analytics.

---

## 2. User Roles & Permission Hierarchy

The system defines 10 first-class operational roles with customized dashboards and navigation:
1. **Super Admin**: Global cluster administration, tenant subscriptions, system health, and audit logs.
2. **Admin**: User management, vendor onboarding authorizations, system settings.
3. **Vendor**: 3PL carrier workspace, fleet management, subscription plan tiering, freight earnings.
4. **Supplier**: Material supplier portal, catalog items, RFQ quotes, PO acceptance, and dispatch.
5. **Customer**: Shipper self-service portal, 4-step consignment booking wizard, live tracking, billing.
6. **Logistics Operator**: Fleet dispatch console, milestone updates, container/air cargo manifests.
7. **Warehouse Manager**: Multi-warehouse capacity, inventory stock audits, GRN receiving, picking/packing.
8. **Procurement Manager**: Purchase requisitions, RFQ comparison matrix, PO authorization workflows.
9. **Finance Manager**: Customer and carrier invoices, accounts payable/receivable, customs duties.
10. **Import/Export Manager**: Customs declarations, tariff duties, Bill of Lading & AWB compliance.

---

## 3. Reusable Enterprise Component Library (MUI)

Located in `logistics-frontend/src/components/common/`:
- `CustomButton`: Supports loading spinners, elevation controls, and semantic variants.
- `CustomInput`: Standardized outlined form inputs with responsive borderRadius.
- `CustomSelect`: Dropdown menus with FormHelperText validation states.
- `CustomDatePicker`: Native calendar picker for delivery and departure dates.
- `CustomAutocomplete`: Type-ahead search for suppliers, products, and ports.
- `CustomCheckbox`, `CustomRadio`, `CustomSwitch`: Form controls with typography matching design tokens.
- `CustomModal`: Accessible dialog wrapper with header, content dividers, and action buttons.
- `CustomDrawer`: Off-canvas drawer for detailed inspections.
- `CustomTable` & `CustomDataGrid`: Dense and advanced sorting, filtering, and pagination tables.
- `CustomCard`: Elevation-0 border-styled cards with header actions.
- `CustomStatusChip`: Semantic colored badges for shipments, documents, POs, and invoices.
- `CustomFileUpload`: Drag-and-drop file upload with size and MIME validation.
- `CustomDocumentViewer`: In-app file preview and download trigger.
- `CustomSearch`: Clearable search input with debounce support.
- `CustomPagination`: Page size selector and item range indicator.
- `CustomTabs`: Navigation tabs with badge counts.
- `CustomBreadcrumbs`: Standardized breadcrumb trail with home navigation.
- `CustomStepper`: Wizard progress stepper with active and completed states.
- `CustomTimeline`: Chronological shipment milestone tracker with status dots and timestamps.
- `CustomLoader`: Circular progress with custom state messaging.
- `CustomConfirmationDialog`: Destructive and approval confirmation modal.

---

## 4. Database & Persistence Layer

- **Database Engine**: PostgreSQL 16
- **ORM**: Prisma ORM 5.18
- **Tables**: 35+ relational entities with cascaded deletes, compound unique constraints, and B-Tree indexes on search fields (`trackingNumber`, `poNumber`, `email`, `documentNumber`).
- **Seed Data**: Fully seeded dataset with realistic enterprise records across all roles, containers, air flights, parcels, POs, invoices, and documents.

---

## 5. Asynchronous Processing & Cache Layer

- **Redis**: In-memory caching and BullMQ queue backbone.
- **Job Queues**:
  - `email-notifications`: Welcome emails, OTP verification codes, and PO approval alerts.
  - `shipment-tracking-events`: Real-time telemetry checkpoint ingestions.
  - `document-processing`: OCR verification and compliance scans.
  - `invoice-generation`: Automated monthly subscription and freight invoices.

