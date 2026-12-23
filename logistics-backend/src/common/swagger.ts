import { Express } from 'express';
import swaggerUi from 'swagger-ui-express';

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Enterprise Logistics Management Platform API',
    version: '1.0.0',
    description:
      'High-performance, multi-modal logistics backend API. Handles ocean containers (FCL/LCL), air cargo, parcel courier, international customs import/export, vendor subscriptions, procurement & PO approvals, warehouse inventory, billing, documents, and real-time tracking.',
    contact: {
      name: 'Enterprise Logistics Systems Team',
      email: 'engineering@enterpriselogistics.io',
    },
  },
  servers: [
    {
      url: 'http://localhost:5001/api/v1',
      description: 'Local Development Server',
    },
    {
      url: 'https://api.logistics.enterprise.io/api/v1',
      description: 'Production Cluster',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT access token retrieved from /auth/login',
      },
    },
  },
  security: [
    {
      BearerAuth: [],
    },
  ],
  paths: {
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'User Login & Token Issuance',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', example: 'superadmin@logistics.io' },
                  password: { type: 'string', example: 'AdminSecurePass2026!' },
                },
                required: ['email', 'password'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Authenticated successfully' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register new user account',
        responses: { 201: { description: 'User registered' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get current user profile and RBAC permissions',
        responses: { 200: { description: 'Profile details' } },
      },
    },
    '/shipments': {
      get: {
        tags: ['Shipments & Logistics'],
        summary: 'List shipments with multi-modal filters',
        responses: { 200: { description: 'Shipments list' } },
      },
      post: {
        tags: ['Shipments & Logistics'],
        summary: 'Create / Book new shipment (Container, Parcel, Air Cargo)',
        responses: { 201: { description: 'Shipment booking created' } },
      },
    },
    '/shipments/tracking/{trackingNumber}': {
      get: {
        tags: ['Shipments & Logistics'],
        summary: 'Live shipment tracking timeline',
        parameters: [
          { name: 'trackingNumber', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Live tracking timeline & coordinates' } },
      },
    },
    '/procurement/orders': {
      get: {
        tags: ['Procurement & Purchase Orders'],
        summary: 'List purchase orders with status filtering',
        responses: { 200: { description: 'Purchase orders' } },
      },
      post: {
        tags: ['Procurement & Purchase Orders'],
        summary: 'Create purchase order and initiate approval workflow',
        responses: { 201: { description: 'PO created' } },
      },
    },
    '/inventory': {
      get: {
        tags: ['Inventory & Warehouses'],
        summary: 'List multi-warehouse stock levels',
        responses: { 200: { description: 'Inventory stock list' } },
      },
    },
    '/documents': {
      get: {
        tags: ['Document Management'],
        summary: 'Centralized document repository query',
        responses: { 200: { description: 'Document catalog' } },
      },
    },
    '/billing': {
      get: {
        tags: ['Billing & Finance'],
        summary: 'List customer and carrier invoices',
        responses: { 200: { description: 'Invoice list' } },
      },
    },
    '/reports/dashboard-metrics': {
      get: {
        tags: ['Reports & Analytics'],
        summary: 'Retrieve executive KPIs, revenue metrics and monthly trends',
        responses: { 200: { description: 'Logistics metrics' } },
      },
    },
  },
};

export const setupSwagger = (app: Express) => {
  app.use('/api/docs', ...(swaggerUi.serve as any), swaggerUi.setup(swaggerSpec) as any);
  app.get('/api/docs/json', (req, res) => res.json(swaggerSpec));
};

