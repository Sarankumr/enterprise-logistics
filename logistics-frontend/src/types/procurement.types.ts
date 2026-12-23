export type PurchaseOrderStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'SENT_TO_SUPPLIER'
  | 'ACCEPTED'
  | 'PARTIALLY_DELIVERED'
  | 'FULLY_DELIVERED'
  | 'INVOICED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED';

export interface PurchaseOrderItem {
  id: string;
  productId: string;
  product?: { name: string; sku: string };
  quantityOrdered: number;
  quantityReceived: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplier?: { companyName: string; contactEmail: string };
  expectedDeliveryDate: string;
  status: PurchaseOrderStatus;
  subtotalAmount: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  shippingAddress: string;
  billingAddress: string;
  notes?: string;
  items: PurchaseOrderItem[];
  createdAt: string;
}

