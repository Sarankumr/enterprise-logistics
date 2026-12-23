# Role & Permission Matrix (RBAC)

The platform enforces Role-Based Access Control (RBAC) across 10 specialized operational roles:

| Module / Resource | Super Admin | Admin | Vendor | Supplier | Customer | Logistics Operator | Warehouse Manager | Procurement Manager | Finance Manager | Import/Export Manager |
|---|---|---|---|---|---|---|---|---|---|---|
| **Users & Roles** | Full CRUD | Full CRUD | Self | Self | Self | View Self | View Self | View Self | View Self | View Self |
| **Vendor Onboarding** | Approve/Reject | Approve/Reject | Edit Own | - | - | View | - | - | View | - |
| **Subscription Plans** | Manage Plans | View Plans | Upgrade/Downgrade | - | - | - | - | - | View Billing | - |
| **Shipments (FCL/LCL)** | Full CRUD | Full CRUD | Manage Fleet | View Linked | Create / Track | Dispatch & Edit | Receive/Inspect | View Linked | View Charges | Customs Check |
| **Air Cargo (AWB)** | Full CRUD | Full CRUD | Manage | - | Book / Track | Flight Manifest | Ground Hold | - | View Rates | Air Customs |
| **Parcel Courier** | Full CRUD | Full CRUD | Manage | - | Book / Track | Dispatch / Route | Sorting Scan | - | View Rates | - |
| **Import / Export** | Full CRUD | Full CRUD | View Docs | View Linked | View Customs | - | Bonded Hold | - | Settle Duties | Full Customs CRUD |
| **Purchase Orders** | Full CRUD | Full CRUD | - | Accept / Ship | - | - | GRN Inspection | Create & Approve | Settle Invoices | - |
| **Warehouse Inventory**| Full CRUD | Full CRUD | Own WH | - | - | View Stock | Full CRUD (Movements) | View Stock | Valuation | Bonded Audit |
| **Documents Vault** | Full CRUD | Full CRUD | Upload/View | Upload Quotes | Upload Consignee | View Manifests | View Challans | PO Contracts | Invoices | Customs Filings |
| **Billing & Payments** | Full CRUD | Full CRUD | Payouts | Invoices | Pay Invoices | - | - | Approve Spend | Full CRUD | Duty Records |
| **Analytics & KPIs** | Global | Executive | Fleet Metrics | Supplier Score | Shipment Stats | Operational Board| Warehouse Util | Spend Matrix | Financial P&L | Duty Reports |

