# End-to-End Business Workflows & Execution Sequences

This document provides detailed sequence diagrams and process specifications for the 8 primary business workflows powering the platform.

---

## Workflow 1: Vendor Onboarding & Verification

```mermaid
sequenceDiagram
    autonumber
    actor V as Logistics Vendor
    participant F as Frontend App
    participant B as Backend API
    participant D as PostgreSQL
    actor A as Admin User

    V->>F: Register as VENDOR
    F->>B: POST /auth/register
    B->>D: Create User, Vendor Profile & Free Trial
    B-->>F: JWT Tokens Issued
    V->>F: Submit Tax, GST & Bank Info
    F->>B: PUT /vendors/:id
    V->>F: Upload Business Registration & Operating License
    F->>B: POST /documents/upload
    B->>D: Save Document (UNDER_REVIEW)
    A->>F: Review Vendor Dossier
    A->>B: PATCH /vendors/:id/review (APPROVED)
    B->>D: Update VendorStatus = APPROVED
    B-->>V: Email Notification: Vendor Approved
    V->>F: Select Subscription Tier & Enter Payment
    F->>B: POST /subscriptions/change-plan
    B-->>V: Vendor Dashboard Access Granted
```

---

## Workflow 2: Customer Multi-Modal Shipment

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer / Shipper
    participant F as Frontend Wizard
    participant B as Backend API
    participant D as Database
    participant T as Tracking Service

    C->>F: Initiate Consignment Booking
    F->>C: Step 1: Select Mode (Ocean FCL, Air, Parcel)
    F->>C: Step 2: Input Origin & Destination
    F->>C: Step 3: Enter Weight, Volume & Cargo Value
    F->>B: Calculate Freight, Duties & Insurance
    B-->>F: Cost Breakdown Returned
    C->>F: Step 4: Confirm Booking & Payment
    F->>B: POST /shipments
    B->>D: Create Shipment (BOOKING_CREATED) & Modal Sub-Record
    B->>T: Record Initial Tracking Checkpoint
    B-->>C: Booking Confirmed (Tracking #: TRK-XXX)
    T-->>C: Real-time Telemetry Updates via /tracking/:number
```

---

## Workflow 3: Procurement & Purchase Order Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor P as Procurement Manager
    participant B as Backend API
    actor S as Material Supplier
    actor W as Warehouse Manager

    P->>B: POST /procurement/requisitions (Create PR)
    P->>B: POST /procurement/orders (Generate PO-2026-XXXX)
    B->>B: Set Status = PENDING_APPROVAL
    P->>B: PATCH /procurement/orders/:id/status (APPROVED)
    B->>S: Dispatch PO PDF via Email & Webhook
    S->>B: Accept PO & Ship Goods
    B->>B: Set Status = SENT_TO_SUPPLIER -> IN_TRANSIT
    Goods Arrives at Warehouse
    W->>B: POST /procurement/orders/:id/grn (Inspect Goods)
    B->>B: Update InventoryItem (+Quantity Accepted)
    B->>B: Set PO Status = FULLY_DELIVERED
    B->>B: Generate Purchase Invoice for Finance Payment
```

---

## Workflow 4: Container Import & Port Clearance

```mermaid
sequenceDiagram
    autonumber
    actor M as Import/Export Manager
    participant B as Backend API
    participant C as Customs / Port Authority

    M->>B: POST /shipments (Mode: CONTAINER_FCL)
    B->>B: Allocate Container # & Vessel Name
    M->>B: POST /import/declarations (File Entry Number & HS Code)
    B->>B: Calculate Import Tariff & VAT Payable
    Vessel Berthed at Port of Entry
    C->>B: Customs Clearance Inspection Completed
    M->>B: PATCH /import/declarations/:id/clearance (Granted = true)
    B->>B: Update Shipment Status = RECEIVED_AT_WAREHOUSE
    B->>B: Track Container Demurrage Free-Days Clock
```

---

## Workflow 5: Export Shipment & Regulatory Compliance

```mermaid
sequenceDiagram
    autonumber
    actor E as Exporter
    participant B as Backend API
    participant D as Document Vault

    E->>B: POST /shipments (Mode: CONTAINER / AIR)
    E->>B: POST /export/declarations (Generate Shipping Bill)
    E->>D: Upload Commercial Invoice, Packing List & Certificate of Origin
    D->>B: Review Documents (All = APPROVED)
    B->>B: Clearance Granted for Export Loading
    B->>B: Set Status = DEPARTED_FROM_ORIGIN
    B->>B: Transmit Bill of Lading to Overseas Consignee
```

---

## Workflow 6: Parcel & Express Courier

```mermaid
sequenceDiagram
    autonumber
    actor C as Shipper
    participant B as Backend API
    actor R as Consignee Receiver

    C->>B: POST /shipments (Mode: PARCEL_COURIER)
    B->>B: Auto-generate Waybill & Shipping Label
    Courier Picks Up Package
    B->>B: Checkpoint: PICKED_UP
    B->>B: Checkpoint: RECEIVED_AT_WAREHOUSE (Sorting Facility)
    B->>B: Checkpoint: OUT_FOR_DELIVERY
    Courier Delivers to Consignee
    R->>Courier: Physical Signature
    Courier->>B: Upload Proof of Delivery (POD)
    B->>B: Status = DELIVERED
```

---

## Workflow 7: Air Cargo (AWB & Flight Dispatch)

```mermaid
sequenceDiagram
    autonumber
    actor O as Air Cargo Operator
    participant B as Backend API

    O->>B: Reserve Cargo Space on Airline (e.g., Emirates EK-902)
    B->>B: Issue 11-Digit Air Waybill (176-XXXXXXXX)
    B->>B: Calculate Chargeable Weight vs Volumetric Ratio
    Aircraft Departed Origin Airport (DXB)
    B->>B: Milestone: DEPARTED_FROM_ORIGIN
    Aircraft Berthed at Destination Airport (JFK)
    B->>B: Milestone: ARRIVED_AT_DESTINATION
    B->>B: Transfer to Bonded Air Customs Hold
```

---

## Workflow 8: Vendor Subscription & Limit Management

```mermaid
sequenceDiagram
    autonumber
    actor V as Logistics Vendor
    participant B as Backend API

    V->>B: GET /subscriptions/plans
    V->>B: POST /subscriptions/change-plan (Tier: PROFESSIONAL, Cycle: YEARLY)
    B->>B: Generate Subscription Invoice & Process Payment
    B->>B: Provision Limits: 2000 Shipments/Mo, 50 Users, 250 GB Storage
    Vendor Books Consignments Throughout Month
    B->>B: Increment shipmentsCountCurrentPeriod
    B->>B: Evaluate Limit: If Count >= Max -> Require Upgrade
```

