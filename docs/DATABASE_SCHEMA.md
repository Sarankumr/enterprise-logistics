# Enterprise Logistics Database Schema & Entity Relationship Model

## 1. Database Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ UserRole : has
    Role ||--o{ UserRole : contains
    Role ||--o{ RolePermission : defines
    Permission ||--o{ RolePermission : grants

    User ||--o| Vendor : operates
    User ||--o| Customer : acts_as
    User ||--o| Supplier : fulfills

    Vendor ||--o| VendorSubscription : holds
    SubscriptionPlan ||--o{ VendorSubscription : provides
    VendorSubscription ||--o{ SubscriptionInvoice : bills

    Customer ||--o{ CustomerAddress : registers
    Customer ||--o{ Shipment : orders
    Customer ||--o{ Invoice : receives

    Supplier ||--o{ SupplierProduct : supplies
    Product ||--o{ SupplierProduct : cataloged_by
    Supplier ||--o{ PurchaseOrder : fulfills

    ProductCategory ||--o{ Product : classifies
    Product ||--o{ InventoryItem : stocks
    Warehouse ||--o{ InventoryItem : stores

    PurchaseOrder ||--o{ PurchaseOrderItem : contains
    PurchaseOrder ||--o{ PurchaseOrderAudit : logs
    PurchaseOrder ||--o{ GoodsReceivedNote : verifies
    GoodsReceivedNote ||--o{ GoodsReceivedItem : inspects

    Shipment ||--o| ContainerShipment : specializes
    Shipment ||--o| ParcelShipment : specializes
    Shipment ||--o| AirCargoShipment : specializes
    Shipment ||--o| ImportDeclaration : declares
    Shipment ||--o| ExportDeclaration : declares
    Shipment ||--o{ TrackingCheckpoint : logs
    Shipment ||--o{ Document : attaches
    Shipment ||--o{ Invoice : charges
```

## 2. Table Specifications & Indexing Strategy

### A. Core Authentication & Identity
- `User`: Primary identifier `id` (UUIDv4), `email` (Indexed, Unique), `passwordHash`, `isEmailVerified`, `status` (AccountStatus Enum).
- `Session`: `id`, `userId` (FK), `refreshTokenHash` (Indexed, Unique), `expiresAt`, `isRevoked`.
- `OtpCode`: `userId` (FK), `code`, `type`, `expiresAt`, `isUsed`.

### B. Multi-Modal Consignments
- `Shipment`:
  - `id` (UUID), `trackingNumber` (Unique, B-Tree index), `bookingReference` (Unique).
  - `shippingMethod` (Enum: CONTAINER_FCL, CONTAINER_LCL, PARCEL_COURIER, AIR_CARGO).
  - `status` (ShipmentStatus Enum, Indexed for high-throughput dashboard queries).
  - `originCountry`, `originCity`, `destinationCountry`, `destinationCity`.
  - `totalWeightKg` (Decimal 10,2), `totalVolumeCbm` (Decimal 10,3), `declaredValue` (Decimal 12,2).
  - `shippingCost`, `customsDutyCost`, `insuranceCost`.
- `ContainerShipment`: `containerNumber` (Unique), `containerType`, `sealNumber`, `vesselName`, `voyageNumber`, `portOfLoading`, `portOfDischarge`, `demurrageFreeDays`, `demurrageDailyRate`.
- `ParcelShipment`: `courierPartner`, `waybillNumber` (Unique), `packageClassification`, `numberOfPieces`, `signatureRequired`, `recipientName`.
- `AirCargoShipment`: `airWaybillNumber` (Unique), `airlineName`, `flightNumber`, `originAirportCode` (IATA 3-letter), `destinationAirportCode`, `chargeableWeightKg`.

### C. Customs & Trade Declarations
- `ImportDeclaration`: `shipmentId` (FK, Unique), `entryNumber` (Unique), `portOfEntry`, `hsCodePrimary`, `commercialValue`, `dutyPayable`, `vatPayable`, `isClearanceGranted`.
- `ExportDeclaration`: `shipmentId` (FK, Unique), `shippingBillNumber` (Unique), `portOfExit`, `destinationCountry`, `certificateOfOriginNo`, `isCustomsCleared`.

### D. Centralized Document Vault
- `Document`:
  - `id` (UUID), `documentNumber` (Unique, Indexed).
  - `title`, `documentType` (Indexed: BILL_OF_LADING, AIR_WAYBILL, COMMERCIAL_INVOICE, PACKING_LIST, etc.).
  - `documentStatus` (Indexed: PENDING, UNDER_REVIEW, APPROVED, REJECTED, EXPIRED, RESUBMISSION_REQUIRED).
  - `fileUrl`, `fileSize`, `mimeType`, `version` (Int).
  - Polymorphic Foreign Keys: `shipmentId`, `purchaseOrderId`, `vendorId`, `supplierId`, `customerId`.
- `DocumentVersion`: `documentId` (FK), `versionNumber`, `fileUrl`, `fileSize`, `uploadedByUserId`.

