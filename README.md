# enterprise-logistics

An end-to-end enterprise logistics and supply chain management platform for real-time fleet tracking, shipment orchestration, warehouse inventory control, vendor onboarding & verification, and automated dispatch workflows.

## Repository Structure

- `logistics-backend/` — Node.js + Express + Prisma + TypeScript REST API (port `5001`, Swagger at `/api/docs`)
- `logistics-frontend/` — Next.js 14 + MUI + Redux Toolkit web portal (port `3000`)
- `logistics-mobile/` — Single white-label React Native (Expo + TypeScript) mobile app covering all 10 roles & full vendor flow
- `docs/` — Architecture, RBAC matrix, database schema, workflows, and OpenAPI spec
- `postman/` — Postman collection & environment
- `.gitignore` — Unified root ignore file covering backend, frontend, mobile (Expo/iOS/Android), Docker, env, uploads, logs, and OS/IDE files
- `start.sh` — Unified launcher script for backend & frontend (plus optional `--mobile` / `--all`)

## Quick Start

### Run Backend + Frontend together

```bash
./start.sh
```

### Run Backend + Frontend + Mobile App together

```bash
./start.sh --all
```

### Service URLs

- Backend API: `http://localhost:5001/api/v1`
- Swagger Docs: `http://localhost:5001/api/docs`
- Health Check: `http://localhost:5001/health`
- Frontend Web: `http://localhost:3000`

### White-Label Mobile App (`logistics-mobile`)

See [logistics-mobile/README.md](./logistics-mobile/README.md) for tenant preset configs (`tenants/*.json`), build-time white-labeling (`TENANT_ID=<id>`), runtime **White-Label Studio**, and the full 5-step **Vendor Onboarding & Operations Flow**.
