import { Router, Response, NextFunction } from 'express';
import { prisma } from '../../database/prisma.service';
import { ResponseUtil } from '../../common/response';
import { NotFoundError } from '../../common/errors';

const router = Router();

// Public endpoint for customer or partner tracking
router.get('/:trackingNumber', async (req, res, next) => {
  try {
    const { trackingNumber } = req.params;
    const shipment = await prisma.shipment.findUnique({
      where: { trackingNumber },
      include: {
        containerShipment: true,
        parcelShipment: true,
        airCargoShipment: true,
        checkpoints: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!shipment) {
      throw new NotFoundError(`No shipment found matching tracking number ${trackingNumber}`);
    }

    const payload = {
      trackingNumber: shipment.trackingNumber,
      bookingReference: shipment.bookingReference,
      status: shipment.status,
      shippingMethod: shipment.shippingMethod,
      origin: {
        country: shipment.originCountry,
        city: shipment.originCity,
        address: shipment.originAddress,
      },
      destination: {
        country: shipment.destinationCountry,
        city: shipment.destinationCity,
        address: shipment.destinationAddress,
      },
      estimatedDeparture: shipment.estimatedDepartureDate,
      actualDeparture: shipment.actualDepartureDate,
      estimatedArrival: shipment.estimatedArrivalDate,
      actualArrival: shipment.actualArrivalDate,
      details: shipment.containerShipment || shipment.parcelShipment || shipment.airCargoShipment,
      timeline: shipment.checkpoints.map((cp) => ({
        status: cp.status,
        location: cp.location,
        countryCode: cp.countryCode,
        description: cp.description,
        timestamp: cp.timestamp,
        coordinates: cp.latitude && cp.longitude ? { lat: cp.latitude, lng: cp.longitude } : null,
      })),
    };

    return ResponseUtil.success(res, payload, 'Live tracking record found');
  } catch (err) {
    next(err);
  }
});

export default router;

