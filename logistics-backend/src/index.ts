import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';

import { config } from './config/environment';
import { setupSwagger } from './common/swagger';
import { globalErrorHandler } from './common/middleware/error.middleware';
import { initWorkers } from './jobs/queues';

// Module routers
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import rolesRoutes from './modules/roles/roles.routes';
import vendorsRoutes from './modules/vendors/vendors.routes';
import subscriptionsRoutes from './modules/subscriptions/subscriptions.routes';
import customersRoutes from './modules/customers/customers.routes';
import suppliersRoutes from './modules/suppliers/suppliers.routes';
import productsRoutes from './modules/products/products.routes';
import warehouseRoutes from './modules/warehouse/warehouse.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import procurementRoutes from './modules/procurement/procurement.routes';
import shipmentsRoutes from './modules/shipments/shipments.routes';
import containersRoutes from './modules/containers/containers.routes';
import parcelsRoutes from './modules/parcels/parcels.routes';
import airCargoRoutes from './modules/air-cargo/air-cargo.routes';
import importRoutes from './modules/import/import.routes';
import exportRoutes from './modules/export/export.routes';
import documentsRoutes from './modules/documents/documents.routes';
import trackingRoutes from './modules/tracking/tracking.routes';
import billingRoutes from './modules/billing/billing.routes';
import notificationsRoutes from './modules/notifications/notifications.routes';
import reportsRoutes from './modules/reports/reports.routes';
import auditRoutes from './modules/audit/audit.routes';
import adminRoutes from './modules/admin/admin.routes';
import roleRoutes from './modules/role/role.routes';
import mobileRoutes from './modules/mobile/mobile.routes';

const app = express();

// Security and utility middleware
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin: config.corsOrigin === '*' ? true : [config.corsOrigin, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  })
);
app.use(compression() as any);
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(morgan(config.env === 'development' ? 'dev' : 'combined'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Static uploads serving
app.use('/uploads', express.static(path.resolve(config.storage.uploadDir)));

// Setup Swagger API Documentation at /api/docs
setupSwagger(app);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: config.appName,
    environment: config.env,
  });
});

// API Routes Mounting under /api/v1
const api = express.Router();
api.use('/auth', authRoutes);
api.use('/users', usersRoutes);
api.use('/roles', rolesRoutes);
api.use('/vendors', vendorsRoutes);
api.use('/subscriptions', subscriptionsRoutes);
api.use('/customers', customersRoutes);
api.use('/suppliers', suppliersRoutes);
api.use('/products', productsRoutes);
api.use('/warehouse', warehouseRoutes);
api.use('/inventory', inventoryRoutes);
api.use('/procurement', procurementRoutes);
api.use('/shipments', shipmentsRoutes);
api.use('/containers', containersRoutes);
api.use('/parcels', parcelsRoutes);
api.use('/air-cargo', airCargoRoutes);
api.use('/import', importRoutes);
api.use('/export', exportRoutes);
api.use('/documents', documentsRoutes);
api.use('/tracking', trackingRoutes);
api.use('/billing', billingRoutes);
api.use('/notifications', notificationsRoutes);
api.use('/reports', reportsRoutes);
api.use('/audit', auditRoutes);
api.use('/admin', adminRoutes);
api.use('/role', roleRoutes);
api.use('/mobile', mobileRoutes);

app.use(config.apiPrefix, api);

// Global Error Handler
app.use(globalErrorHandler);

// Start server
const server = app.listen(config.port, () => {
  console.log(`====================================================`);
  console.log(`🚀 ${config.appName} Backend API`);
  console.log(`📡 Server listening on port: ${config.port}`);
  console.log(`📖 API Documentation: http://localhost:${config.port}/api/docs`);
  console.log(`🩺 Health check: http://localhost:${config.port}/health`);
  console.log(`====================================================`);

  // Start background queue workers
  initWorkers();
});

export default app;

