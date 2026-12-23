# Production Deployment & Infrastructure Guide

This guide describes how to run and deploy the Enterprise Logistics Management Platform using Docker, Docker Compose, or Kubernetes.

## 1. Local / Single-Node Deployment with Docker Compose

Ensure Docker Engine and Docker Compose are installed.

```bash
# Clone the repository and navigate to root
cd enterprise-logistics

# Start PostgreSQL, Redis, Backend API, and Next.js Frontend
docker compose up -d --build

# Run Prisma database migrations inside the backend container
docker compose exec backend npx prisma migrate deploy

# Seed initial enterprise data (10 roles, sample shipments, warehouses)
docker compose exec backend npx prisma db seed
```

### Port Mappings
- **Frontend App**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000/api/v1`
- **Swagger Documentation**: `http://localhost:5000/api/docs`
- **PostgreSQL**: `localhost:5432`
- **Redis Cache & BullMQ**: `localhost:6379`

---

## 2. Kubernetes Multi-Node Architecture (Production)

For multi-region, high-availability deployments:

```
[Cloud Load Balancer / AWS ALB / GCP Ingress]
                  |
     +------------+------------+
     |                         |
[Next.js Frontend Pods]   [Nest/Express Backend Pods]
(Auto-scaled HPA: 3-20)   (Auto-scaled HPA: 5-50)
                               |
                  +------------+------------+
                  |                         |
        [PostgreSQL Primary / Replica]  [Redis Sentinel Cluster]
```

---

## 3. Database Backup & Disaster Recovery

### Automated Nightly Backup
```bash
# PostgreSQL logical dump with compression
pg_dump -U postgres -h localhost -Fc enterprise_logistics > /backups/logistics_$(date +%Y%m%d_%H%M%S).dump

# Point-in-time recovery
pg_restore -U postgres -d enterprise_logistics /backups/logistics_20261102_120000.dump
```

