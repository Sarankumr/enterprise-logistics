import { apiClient } from './api';
import { DocumentStatus, LogisticsDocument, Shipment } from '../types';
import { MOCK_DOCUMENTS, MOCK_SHIPMENTS } from './mockData';

let localShipments: Shipment[] = [...MOCK_SHIPMENTS];
let localDocuments: LogisticsDocument[] = [...MOCK_DOCUMENTS];

export const logisticsService = {
  async listShipments(search?: string, status?: string): Promise<Shipment[]> {
    try {
      const res = await apiClient.get('/shipments', { params: { search, status, limit: 50 } });
      const data = res.data?.data;
      if (Array.isArray(data) && data.length > 0) return data as Shipment[];
    } catch {
      // Offline fallback
    }
    return localShipments.filter((s) => {
      const q = (search || '').toLowerCase();
      const matchSearch =
        !q ||
        s.trackingNumber.toLowerCase().includes(q) ||
        s.originAddress.toLowerCase().includes(q) ||
        s.destinationAddress.toLowerCase().includes(q);
      const matchStatus = !status || s.status === status;
      return matchSearch && matchStatus;
    });
  },

  async trackShipment(trackingNumber: string): Promise<Shipment | null> {
    try {
      const res = await apiClient.get(`/shipments/tracking/${encodeURIComponent(trackingNumber.trim())}`);
      return res.data?.data as Shipment;
    } catch {
      return (
        localShipments.find((s) => s.trackingNumber.toLowerCase() === trackingNumber.trim().toLowerCase()) || null
      );
    }
  },

  async createShipment(payload: {
    originAddress: string;
    destinationAddress: string;
    shippingMethod: string;
    weight: number;
    cargoValue: number;
    description: string;
  }): Promise<Shipment> {
    try {
      const res = await apiClient.post('/shipments', payload);
      return res.data.data as Shipment;
    } catch {
      const prefix =
        payload.shippingMethod === 'AIR_CARGO'
          ? 'AIR'
          : payload.shippingMethod === 'PARCEL_COURIER'
            ? 'PCL'
            : 'SEA';
      const created: Shipment = {
        id: `shp-${Date.now()}`,
        trackingNumber: `TRK-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`,
        originAddress: payload.originAddress,
        destinationAddress: payload.destinationAddress,
        shippingMethod: payload.shippingMethod,
        status: 'BOOKING_CREATED',
        weight: payload.weight,
        cargoValue: payload.cargoValue,
        description: payload.description,
        estimatedDelivery: new Date(Date.now() + 7 * 86400000).toISOString(),
        createdAt: new Date().toISOString(),
        events: [
          {
            id: `ev-${Date.now()}`,
            status: 'BOOKING_CREATED',
            location: payload.originAddress,
            note: 'Consignment created via mobile app',
            timestamp: new Date().toISOString(),
          },
        ],
      };
      localShipments = [created, ...localShipments];
      return created;
    }
  },

  async updateShipmentStatus(id: string, status: string, location: string, note: string): Promise<Shipment> {
    try {
      const res = await apiClient.patch(`/shipments/${id}/status`, { status, location, note });
      return res.data.data as Shipment;
    } catch {
      const idx = localShipments.findIndex((s) => s.id === id);
      if (idx >= 0) {
        const updated: Shipment = {
          ...localShipments[idx],
          status,
          events: [
            ...(localShipments[idx].events || []),
            {
              id: `ev-${Date.now()}`,
              status,
              location: location || 'In Transit Hub',
              note: note || `Updated to ${status}`,
              timestamp: new Date().toISOString(),
            },
          ],
        };
        localShipments[idx] = updated;
        return updated;
      }
      throw new Error('Shipment not found');
    }
  },

  async listDocuments(): Promise<LogisticsDocument[]> {
    try {
      const res = await apiClient.get('/documents');
      const data = res.data?.data;
      if (Array.isArray(data) && data.length > 0) return data as LogisticsDocument[];
    } catch {
      // Offline fallback
    }
    return localDocuments;
  },

  async uploadDocument(payload: {
    fileName: string;
    documentType: string;
    uri?: string;
    mimeType?: string;
    fileSize?: number;
  }): Promise<LogisticsDocument> {
    if (payload.uri) {
      try {
        const formData = new FormData();
        formData.append('documentType', payload.documentType);
        formData.append('file', {
          uri: payload.uri,
          name: payload.fileName,
          type: payload.mimeType || 'application/pdf',
        } as any);
        const res = await apiClient.post('/documents/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data.data as LogisticsDocument;
      } catch {
        // Fallback to local mock entry
      }
    }
    const doc: LogisticsDocument = {
      id: `doc-${Date.now()}`,
      fileName: payload.fileName,
      documentType: payload.documentType,
      documentStatus: 'UNDER_REVIEW',
      fileSize: payload.fileSize || 342000,
      createdAt: new Date().toISOString(),
    };
    localDocuments = [doc, ...localDocuments];
    return doc;
  },

  async reviewDocument(id: string, status: DocumentStatus, reviewNotes?: string): Promise<LogisticsDocument> {
    try {
      const res = await apiClient.patch(`/documents/${id}/review`, { status, reviewNotes });
      return res.data.data as LogisticsDocument;
    } catch {
      const idx = localDocuments.findIndex((d) => d.id === id);
      if (idx >= 0) {
        localDocuments[idx] = { ...localDocuments[idx], documentStatus: status, reviewNotes };
        return localDocuments[idx];
      }
      throw new Error('Document not found');
    }
  },

  async getRoleMetrics(roleSlug: string): Promise<any> {
    try {
      const res = await apiClient.get(`/reports/role-metrics/${roleSlug}`);
      return res.data?.data;
    } catch {
      return null;
    }
  },

  async getDashboardMetrics(): Promise<any> {
    try {
      const res = await apiClient.get('/reports/dashboard-metrics');
      return res.data?.data;
    } catch {
      return {
        overview: { totalUsers: 128, totalVendors: 24, totalCustomers: 64, totalSuppliers: 18, totalPOs: 42, pendingDocuments: 7 },
        shipments: { total: 312, active: 48, delivered: 256, byMethod: { containers: 132, parcels: 118, airCargo: 62 } },
        finance: { totalRevenue: 379000, collectedRevenue: 318400, outstandingRevenue: 60600, totalInvoices: 94 },
      };
    }
  },
};
