export type ShippingMethod =
  | 'CONTAINER_FCL'
  | 'CONTAINER_LCL'
  | 'PARCEL_COURIER'
  | 'AIR_CARGO';

export type ShipmentStatus =
  | 'BOOKING_CREATED'
  | 'BOOKING_CONFIRMED'
  | 'PICKUP_SCHEDULED'
  | 'PICKED_UP'
  | 'RECEIVED_AT_WAREHOUSE'
  | 'PROCESSING'
  | 'CUSTOMS_CLEARANCE'
  | 'IN_TRANSIT'
  | 'DEPARTED_FROM_ORIGIN'
  | 'ARRIVED_AT_DESTINATION'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'DELIVERY_FAILED'
  | 'RETURNED'
  | 'CANCELLED'
  | 'ON_HOLD';

export interface TrackingCheckpoint {
  id: string;
  status: ShipmentStatus;
  location: string;
  countryCode?: string;
  description: string;
  timestamp: string;
  latitude?: number;
  longitude?: number;
}

export interface ContainerDetails {
  containerNumber: string;
  containerType: string;
  sealNumber: string;
  vesselName: string;
  voyageNumber: string;
  portOfLoading: string;
  portOfDischarge: string;
  carrierLine: string;
  billOfLadingNumber?: string;
}

export interface ParcelDetails {
  courierPartner: string;
  waybillNumber: string;
  packageClassification: string;
  numberOfPieces: number;
  recipientName: string;
  recipientPhone: string;
}

export interface AirCargoDetails {
  airWaybillNumber: string;
  airlineName: string;
  flightNumber: string;
  originAirportCode: string;
  destinationAirportCode: string;
  chargeableWeightKg: number;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  bookingReference: string;
  shippingMethod: ShippingMethod;
  status: ShipmentStatus;
  originCountry: string;
  originCity: string;
  originAddress: string;
  destinationCountry: string;
  destinationCity: string;
  destinationAddress: string;
  totalWeightKg: number;
  totalVolumeCbm: number;
  declaredValue: number;
  currency: string;
  shippingCost: number;
  estimatedDepartureDate?: string;
  estimatedArrivalDate?: string;
  containerShipment?: ContainerDetails;
  parcelShipment?: ParcelDetails;
  airCargoShipment?: AirCargoDetails;
  checkpoints?: TrackingCheckpoint[];
  customer?: { id: string; companyName?: string };
  vendor?: { id: string; companyName?: string };
  createdAt: string;
}

