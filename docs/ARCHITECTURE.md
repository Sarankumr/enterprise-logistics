# Enterprise Logistics Management Platform - Architectural Blueprint

## 1. System Overview

The **Enterprise Logistics Management Platform** is a distributed, multi-modal supply chain and international freight management architecture designed to automate:
- Domestic and trans-oceanic shipping (Full Container Load / Less than Container Load).
- Air cargo consignments and Air Waybill (AWB) generation.
- Express parcel and last-mile courier delivery.
- Cross-border customs compliance, import declarations, and export shipping bills.
- Multi-tier procurement, RFQ quotation comparison, and Purchase Order approvals.
- Real-time telematics tracking and checkpoint telemetry.
- Multi-currency billing, customs tariffs, duties, and payment processing.

```mermaid
flowchart TD
    Client[Next.js Enterprise Frontend] -->|HTTPS / REST API| Gateway[API Gateway / Ingress Controller]
    Gateway --> AuthSvc[Auth & RBAC Service]
    Gateway --> ShipmentSvc[Shipment & Multi-Modal Service]
    Gateway --> ProcureSvc[Procurement & PO Service]
    Gateway --> WareSvc[Warehouse & Inventory Service]
    Gateway --> DocSvc[Document Management Vault]
    Gateway --> BillingSvc[Billing & Payment Service]
    Gateway --> ReportSvc[Reporting & Analytics Engine]

    ShipmentSvc -->|Database Queries| Postgres[(PostgreSQL Primary Database)]
    ProcureSvc --> Postgres
    WareSvc --> Postgres
    DocSvc --> Postgres
    BillingSvc --> Postgres
    AuthSvc --> Postgres

    ShipmentSvc -->|Dispatch Status Events| Redis[(Redis Cluster)]
    DocSvc -->|Queue OCR / Verification| Redis
    Redis -->|Background Processing| BullMQ[BullMQ Job Workers]
    BullMQ -->|Async SMTP / Webhooks| ExternalPartners[External Shipping Carriers & Customs]
```

## 2. Microservices Domain Decomposition

The backend architecture is partitioned into 24 distinct domain boundaries:

| # | Service Domain | Core Responsibilities |
|---|----------------|-----------------------|
| 1 | **Authentication Service** | JWT issuance, refresh token rotation, password hashing with bcrypt, OTP verification. |
| 2 | **User Management Service** | Enterprise account profiles, multi-role assignment, suspension, and activation. |
| 3 | **Role & Permission Service** | Granular RBAC definitions across 10 system roles and actions. |
| 4 | **Vendor Management Service** | 3PL onboarding, business verification, GST/Tax IDs, bank account details. |
| 5 | **Subscription Service** | SaaS tiering (Free, Basic, Pro, Enterprise), monthly/annual billing, usage tracking. |
| 6 | **Customer Service** | Business/individual accounts, multiple shipping and billing addresses, support tickets. |
| 7 | **Supplier Service** | Product catalogs, lead times, MOQ, supplier quotations, performance scores. |
| 8 | **Product Service** | SKU catalog, HS classification codes, dimensions, weights, hazardous flags. |
| 9 | **Procurement Service** | Purchase requisitions, RFQs, vendor quotation comparison matrix. |
| 10 | **Purchase Order Service** | PO generation, multi-stage approval workflow, PDF export, audit trails. |
| 11 | **Goods Received Service** | GRN inspection, accepted/rejected quantities, batch number logging. |
| 12 | **Warehouse Service** | Multi-warehouse directory, storage capacity (CBM), and utilization tracking. |
| 13 | **Inventory Service** | Stock on hand, reserved stock, stock-in/out, transfers, low-stock threshold alerting. |
| 14 | **Shipment Service** | Central booking, tracking numbers, route origin/destination, freight calculation. |
| 15 | **Container Service** | 20FT, 40FT, 40HC dry & reefer containers, vessel details, demurrage/detention. |
| 16 | **Parcel Service** | Courier integration (FedEx, DHL, UPS), shipping labels, proof of delivery. |
| 17 | **Air Cargo Service** | Airlines (Emirates, Lufthansa, Qatar), flight allocations, IATA airports, AWB generation. |
| 18 | **Import Service** | Customs declarations, duty/tax assessment, broker filings, customs release. |
| 19 | **Export Service** | Shipping Bills, Certificates of Origin, export compliance, exit port clearances. |
| 20 | **Document Service** | 18 document types, status workflows (Review/Approve/Reject), versioning, PDF previews. |
| 21 | **Tracking Service** | Real-time GPS coordinates, milestone timeline, public tracking lookups. |
| 22 | **Billing & Finance Service** | Freight invoices, multi-currency support, payment receipts, accounts receivable. |
| 23 | **Notification Service** | Multi-channel dispatch (In-App, Email, SMS, Webhook). |
| 24 | **Analytics & Audit Service** | Executive KPI dashboards, revenue trajectories, immutable audit logs. |

## 3. Security Architecture
- **Authentication**: JWT access tokens (15m expiry) coupled with cryptographically hashed refresh tokens (7d expiry) stored in database sessions.
- **RBAC Matrix**: Role-Based and Permission-Based Access Control enforcing least privilege across all 10 roles.
- **Payload Validation**: Strict runtime Zod schema validation on all inputs before controller execution.
- **Data Protection**: TLS 1.3 in transit, AES-256 for document storage at rest, Bcrypt (10 rounds) for passwords.
- **API Defense**: Helmet HTTP headers, CORS whitelisting, and Redis-backed rate limiting (1000 req/15min).

