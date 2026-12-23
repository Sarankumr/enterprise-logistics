import { prisma } from '../../database/prisma.service';
import { NotFoundError } from '../../common/errors';

export class BillingService {
  public static async listInvoices(page = 1, limit = 20, status?: string, customerId?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (status) where.status = status as any;
    if (customerId) where.customerId = customerId;

    const [total, invoices] = await Promise.all([
      prisma.invoice.count({ where }),
      prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { id: true, companyName: true, user: { select: { firstName: true, lastName: true, email: true } } } },
          shipment: { select: { id: true, trackingNumber: true, shippingMethod: true } },
          items: true,
          payments: true,
        },
      }),
    ]);

    return {
      invoices,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  public static async getInvoiceById(id: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: { include: { user: true, addresses: true } },
        shipment: true,
        items: true,
        payments: true,
      },
    });

    if (!invoice) throw new NotFoundError('Invoice not found');
    return invoice;
  }

  public static async createInvoice(data: {
    customerId?: string;
    shipmentId?: string;
    invoiceType?: string;
    dueDate: string;
    currency?: string;
    taxRatePercent?: number;
    notes?: string;
    items: Array<{ description: string; quantity: number; unitPrice: number }>;
  }) {
    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const subtotal = data.items.reduce((acc, it) => acc + (it.quantity * it.unitPrice), 0);
    const taxRate = data.taxRatePercent !== undefined ? data.taxRatePercent : 5.0;
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount;

    return prisma.invoice.create({
      data: {
        invoiceNumber,
        customerId: data.customerId,
        shipmentId: data.shipmentId,
        invoiceType: data.invoiceType || 'FREIGHT_INVOICE',
        status: 'ISSUED',
        dueDate: new Date(data.dueDate),
        currency: data.currency || 'USD',
        subtotalAmount: subtotal,
        taxRatePercent: taxRate,
        taxAmount,
        totalAmount,
        notes: data.notes,
        items: {
          create: data.items.map((i) => ({
            description: i.description,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            amount: i.quantity * i.unitPrice,
          })),
        },
      },
      include: { items: true },
    });
  }

  public static async recordPayment(invoiceId: string, data: {
    amount: number;
    paymentMethod: any;
    gatewayPaymentId?: string;
  }) {
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) throw new NotFoundError('Invoice not found');

    const transactionRef = `TXN-${Date.now().toString().slice(-8)}${Math.floor(10 + Math.random() * 90)}`;

    return prisma.$transaction(async (tx) => {
      const payment = await tx.paymentTransaction.create({
        data: {
          transactionRef,
          invoiceId,
          paymentMethod: data.paymentMethod,
          amount: data.amount,
          currency: invoice.currency,
          status: 'COMPLETED',
          gatewayPaymentId: data.gatewayPaymentId,
        },
      });

      const updatedPaidAmount = Number(invoice.paidAmount) + Number(data.amount);
      const isFullyPaid = updatedPaidAmount >= Number(invoice.totalAmount);

      await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          paidAmount: updatedPaidAmount,
          status: isFullyPaid ? 'PAID' : 'PARTIALLY_PAID',
          paidAt: isFullyPaid ? new Date() : undefined,
        },
      });

      return payment;
    });
  }
}

