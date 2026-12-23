import { prisma } from '../../database/prisma.service';
import { NotFoundError, ValidationError } from '../../common/errors';
import { JobService } from '../../jobs/queues';

export class ShipmentsService {
  public static async listShipments(
    page = 1,
    limit = 20,
    filters?: {
      status?: string;
      shippingMethod?: string;
      search?: string;
      customerId?: string;
      vendorId?: string;
    }
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filters?.status) where.status = filters.status as any;
    if (filters?.shippingMethod) where.shippingMethod = filters.shippingMethod as any;
    if (filters?.customerId) where.customerId = filters.customerId;
    if (filters?.vendorId) where.vendorId = filters.vendorId;

    if (filters?.search) {
      where.OR = [
        { trackingNumber: { contains: filters.search, mode: 'insensitive' } },
        { bookingReference: { contains: filters.search, mode: 'insensitive' } },
        { originCity: { contains: filters.search, mode: 'insensitive' } },
        { destinationCity: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [total, shipments] = await Promise.all([
      prisma.shipment.count({ where }),
      prisma.shipment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          containerShipment: true,
          parcelShipment: true,
          airCargoShipment: true,
          importDeclaration: true,
          exportDeclaration: true,
          customer: { select: { id: true, companyName: true, user: { select: { firstName: true, lastName: true, email: true } } } },
          vendor: { select: { id: true, companyName: true } },
          checkpoints: { orderBy: { timestamp: 'desc' }, take: 1 },
        },
      }),
    ]);

    return {
      shipments,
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

  public static async getShipmentByTrackingNumber(trackingNumber: string) {
    const shipment = await prisma.shipment.findUnique({
      where: { trackingNumber },
      include: {
        containerShipment: true,
        parcelShipment: true,
        airCargoShipment: true,
        importDeclaration: true,
        exportDeclaration: true,
        customer: { include: { user: true } },
        vendor: true,
        checkpoints: { orderBy: { timestamp: 'desc' } },
        documents: true,
        invoices: true,
      },
    });

    if (!shipment) throw new NotFoundError(`Shipment with tracking number ${trackingNumber} not found`);
    return shipment;
  }

  public static async getShipmentById(id: string) {
    const shipment = await prisma.shipment.findUnique({
      where: { id },
      include: {
        containerShipment: true,
        parcelShipment: true,
        airCargoShipment: true,
        importDeclaration: true,
        exportDeclaration: true,
        customer: { include: { user: true } },
        vendor: true,
        checkpoints: { orderBy: { timestamp: 'desc' } },
        documents: true,
        invoices: true,
      },
    });

    if (!shipment) throw new NotFoundError('Shipment not found');
    return shipment;
  }

  public static async createShipment(userId: string, data: any) {
    const trackingNumber = `TRK-${Date.now().toString().slice(-8)}${Math.floor(10 + Math.random() * 90)}`;
    const bookingReference = `BKG-${Math.floor(100000 + Math.random() * 900000)}`;

    return prisma.$transaction(async (tx) => {
      const shipment = await tx.shipment.create({
        data: {
          trackingNumber,
          bookingReference,
          shippingMethod: data.shippingMethod,
          status: 'BOOKING_CREATED',
          vendorId: data.vendorId,
          customerId: data.customerId,
          createdByUserId: userId,
          originCountry: data.originCountry,
          originCity: data.originCity,
          originAddress: data.originAddress,
          destinationCountry: data.destinationCountry,
          destinationCity: data.destinationCity,
          destinationAddress: data.destinationAddress,
          estimatedDepartureDate: data.estimatedDepartureDate ? new Date(data.estimatedDepartureDate) : undefined,
          estimatedArrivalDate: data.estimatedArrivalDate ? new Date(data.estimatedArrivalDate) : undefined,
          totalWeightKg: data.totalWeightKg,
          totalVolumeCbm: data.totalVolumeCbm,
          declaredValue: data.declaredValue,
          currency: data.currency || 'USD',
          shippingCost: data.shippingCost,
          customsDutyCost: data.customsDutyCost || 0.0,
          insuranceCost: data.insuranceCost || 0.0,
        },
      });

      // Sub-modal creation
      if (data.shippingMethod === 'CONTAINER_FCL' || data.shippingMethod === 'CONTAINER_LCL') {
        await tx.containerShipment.create({
          data: {
            shipmentId: shipment.id,
            containerNumber: data.containerNumber || `MSCU${Math.floor(1000000 + Math.random() * 9000000)}`,
            containerType: data.containerType || 'DRY_40FT',
            sealNumber: data.sealNumber || `SEAL-${Math.floor(100000 + Math.random() * 900000)}`,
            vesselName: data.vesselName || 'Ever Given',
            voyageNumber: data.voyageNumber || 'V-2026-A',
            portOfLoading: data.portOfLoading || data.originCity,
            portOfDischarge: data.portOfDischarge || data.destinationCity,
            carrierLine: data.carrierLine || 'Maersk Line',
            billOfLadingNumber: `BL-${Date.now().toString().slice(-8)}`,
          },
        });
      } else if (data.shippingMethod === 'PARCEL_COURIER') {
        await tx.parcelShipment.create({
          data: {
            shipmentId: shipment.id,
            courierPartner: data.courierPartner || 'DHL Express',
            waybillNumber: data.waybillNumber || `WAY-${Date.now().toString().slice(-10)}`,
            packageClassification: data.packageClassification || 'PARCEL_STANDARD',
            numberOfPieces: data.numberOfPieces || 1,
            signatureRequired: data.signatureRequired ?? true,
            recipientName: data.recipientName || 'Authorized Receiver',
            recipientPhone: data.recipientPhone || '+1-555-0100',
          },
        });
      } else if (data.shippingMethod === 'AIR_CARGO') {
        await tx.airCargoShipment.create({
          data: {
            shipmentId: shipment.id,
            airWaybillNumber: data.airWaybillNumber || `176-${Math.floor(10000000 + Math.random() * 90000000)}`,
            airlineName: data.airlineName || 'Emirates SkyCargo',
            flightNumber: data.flightNumber || 'EK-902',
            originAirportCode: data.originAirportCode || 'DXB',
            destinationAirportCode: data.destinationAirportCode || 'JFK',
            chargeableWeightKg: data.chargeableWeightKg || data.totalWeightKg,
          },
        });
      }

      // Initial Checkpoint
      await tx.trackingCheckpoint.create({
        data: {
          shipmentId: shipment.id,
          status: 'BOOKING_CREATED',
          location: `${data.originCity}, ${data.originCountry}`,
          countryCode: data.originCountry,
          description: 'Shipment booking created and confirmed in logistics system',
          source: 'SYSTEM',
        },
      });

      return shipment;
    });
  }

  public static async updateShipmentStatus(
    shipmentId: string,
    status: any,
    checkpoint: {
      location: string;
      countryCode: string;
      description: string;
      latitude?: number;
      longitude?: number;
    }
  ) {
    const shipment = await prisma.shipment.findUnique({ where: { id: shipmentId } });
    if (!shipment) throw new NotFoundError('Shipment not found');

    const updated = await prisma.$transaction(async (tx) => {
      const ship = await tx.shipment.update({
        where: { id: shipmentId },
        data: {
          status,
          deliveredAt: status === 'DELIVERED' ? new Date() : undefined,
          actualArrivalDate: status === 'ARRIVED_AT_DESTINATION' ? new Date() : undefined,
          actualDepartureDate: status === 'DEPARTED_FROM_ORIGIN' ? new Date() : undefined,
        },
      });

      await tx.trackingCheckpoint.create({
        data: {
          shipmentId,
          status,
          location: checkpoint.location,
          countryCode: checkpoint.countryCode,
          description: checkpoint.description,
          latitude: checkpoint.latitude,
          longitude: checkpoint.longitude,
          source: 'CARRIER_API',
        },
      });

      return ship;
    });

    JobService.dispatchShipmentStatusUpdate({
      shipmentId,
      status,
      location: checkpoint.location,
      note: checkpoint.description,
    });

    return updated;
  }
}

