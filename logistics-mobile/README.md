# Logistics Mobile App (White-Label · All Roles · Vendor Flow)

A single React Native (Expo + TypeScript) mobile application that handles **all 10 platform roles**, includes the complete **Vendor Flow (Workflows 1 & 8)**, and supports **build-time & runtime white-labeling**.

## Quick Start

```bash
cd logistics-mobile
npm install
npx expo start
```

Or launch directly from the repo root using the unified runner script:

```bash
./start.sh --all
```

## White-Labeling

### 1. Build-Time White-Label (Separate branded apps per client)

Each client tenant lives in `tenants/<tenant-id>.json` and controls:
- App Name, Slug, iOS Bundle ID, Android Package Name
- Primary / Accent / Light / Dark palettes
- API Base URL, Support Email, Currency
- Feature flags (`vendorPortal`, `subscriptions`, `fleetTelematics`, `multiModalBooking`, `documentVault`, `adminReview`, etc.)

Run or build any tenant:

```bash
npm run start:apex       # Apex Freight Global
npm run start:swiftport  # SwiftPort Carrier
npm run start:nordic     # Nordic Cold-Chain
TENANT_ID=apex-freight npx expo prebuild
```

You can also override via environment variables: `APP_NAME`, `APP_SLUG`, `IOS_BUNDLE_ID`, `ANDROID_PACKAGE`, `EXPO_PUBLIC_API_URL`.

### 2. Runtime White-Label Studio (Live switching in-app)

Open the **Brand** tab inside the app (or the preview pills on the Sign In screen) to:
- Switch between tenant presets live
- Customize App Name, Company Name, Logo Initials, Primary/Accent colors, Support Email & API Base URL
- Toggle feature flags per tenant
- Switch Light / Dark mode
- Ping backend `/health` diagnostics

## Included Vendor Flow (Workflows 1 & 8)

- **Vendor Hub**: Account approval status, onboarding completeness meter, KPI cards, quick workflow navigation
- **5-Step Vendor Onboarding Wizard**:
  1. Company & Legal Info (BRN, Tax/EIN, VAT/GST, Industry)
  2. Banking & Settlement Account (Bank, Account/IBAN, Routing, SWIFT/BIC)
  3. Registered Billing Address
  4. KYC Compliance Document Upload (`expo-document-picker` → `POST /documents/upload`)
  5. Review & Submit (`PUT /vendors/:id`)
- **Dispatches & Fleet Telematics**: Accept assigned loads, advance transit status to delivered, inspect trucks/drivers/GPS/reefer temperature
- **Subscriptions & Payouts**: Plan comparison (`FREE`, `BASIC`, `PROFESSIONAL`, `ENTERPRISE`), Monthly/Yearly billing toggle, usage limits meter, `POST /subscriptions/change-plan`, and payout settlement history
- **Admin Vendor Approvals**: Dossier inspection with Approve / Reject / Suspend actions & verification notes (`PATCH /vendors/:id/review`)

## All 10 Supported Roles

`SUPER_ADMIN`, `ADMIN`, `VENDOR`, `SUPPLIER`, `CUSTOMER`, `LOGISTICS_OPERATOR`, `WAREHOUSE_MANAGER`, `PROCUREMENT_MANAGER`, `FINANCE_MANAGER`, `IMPORT_EXPORT_MANAGER`.

When the backend (`http://localhost:5001/api/v1`) is running with PostgreSQL, the app connects directly to the live API with JWT auto-refresh. When offline, Demo Mode provides realistic local data so every screen and flow can be explored immediately.
