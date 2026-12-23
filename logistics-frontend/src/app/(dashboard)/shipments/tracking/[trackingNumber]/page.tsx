'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Divider,
  Button,
  TextField,
  MenuItem,
} from '@mui/material';
import { useParams } from 'next/navigation';
import { AppLayout } from '../../../../../components/layout/AppLayout';
import {
  CustomCard,
  CustomButton,
  CustomStatusChip,
  CustomTimeline,
  CustomModal,
  CustomInput,
  CustomSelect,
  CustomBreadcrumbs,
  CustomLoader,
} from '../../../../../components/common';
import {
  useGetShipmentByTrackingQuery,
  useUpdateShipmentStatusMutation,
} from '../../../../../services/api/shipmentsApi';
import DirectionsBoatIcon from '@mui/icons-material/DirectionsBoat';
import FlightIcon from '@mui/icons-material/Flight';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AddLocationIcon from '@mui/icons-material/AddLocation';

export default function ShipmentTrackingPage() {
  const params = useParams();
  const trackingNumber = (params?.trackingNumber as string) || '';

  const { data, isLoading, refetch } = useGetShipmentByTrackingQuery(trackingNumber);
  const [updateStatusMutation, { isLoading: isUpdating }] = useUpdateShipmentStatusMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('IN_TRANSIT');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  const shipment = data?.data;

  const handleUpdateStatus = async () => {
    if (!shipment?.details?.shipmentId && !trackingNumber) return;

    try {
      await updateStatusMutation({
        id: shipment.details?.shipmentId || trackingNumber,
        status: newStatus,
        checkpoint: {
          location: location || `${shipment.destination?.city}, ${shipment.destination?.country}`,
          countryCode: shipment.destination?.country || 'US',
          description: description || `Consignment checkpoint recorded: ${newStatus}`,
        },
      }).unwrap();

      setModalOpen(false);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <CustomLoader message="Connecting to global telematics & carrier tracking networks..." />
      </AppLayout>
    );
  }

  if (!shipment) {
    return (
      <AppLayout>
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" color="error.main" fontWeight={700}>
            Shipment Not Found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            No records found for tracking identifier &ldquo;{trackingNumber}&rdquo;.
          </Typography>
        </Box>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <CustomBreadcrumbs
        items={[
          { label: 'Shipments', href: '/shipments' },
          { label: `Tracking: ${trackingNumber}` },
        ]}
      />

      {/* Header Bar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="h4" fontWeight={800} color="text.primary">
              {trackingNumber}
            </Typography>
            <CustomStatusChip status={shipment.status} />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Booking Reference: <strong>{shipment.bookingReference}</strong> • Mode: <strong>{shipment.shippingMethod?.replace(/_/g, ' ')}</strong>
          </Typography>
        </Box>

        <CustomButton
          variant="contained"
          color="secondary"
          startIcon={<AddLocationIcon />}
          onClick={() => setModalOpen(true)}
        >
          Update Milestone
        </CustomButton>
      </Box>

      <Grid container spacing={3}>
        {/* Left Side: Route and Telemetry Details */}
        <Grid item xs={12} lg={4}>
          <CustomCard title="Consignment Route & Manifest" sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Paper variant="outlined" sx={{ p: 2, backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC' }}>
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  ORIGIN DEPARTURE
                </Typography>
                <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                  {shipment.origin?.city}, {shipment.origin?.country}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  {shipment.origin?.address}
                </Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 2, backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC' }}>
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  FINAL DESTINATION DISCHARGE
                </Typography>
                <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                  {shipment.destination?.city}, {shipment.destination?.country}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  {shipment.destination?.address}
                </Typography>
              </Paper>

              {/* Modal Details Section */}
              {shipment.details && (
                <Box sx={{ pt: 1 }}>
                  <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" sx={{ mb: 1 }}>
                    CARRIER SPECIFICATIONS
                  </Typography>
                  {shipment.details.containerNumber && (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>Container:</strong> {shipment.details.containerNumber} ({shipment.details.containerType})
                    </Typography>
                  )}
                  {shipment.details.vesselName && (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>Vessel / Voyage:</strong> {shipment.details.vesselName} / {shipment.details.voyageNumber}
                    </Typography>
                  )}
                  {shipment.details.airWaybillNumber && (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>AWB #:</strong> {shipment.details.airWaybillNumber} ({shipment.details.airlineName})
                    </Typography>
                  )}
                  {shipment.details.waybillNumber && (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>Courier Waybill:</strong> {shipment.details.waybillNumber} ({shipment.details.courierPartner})
                    </Typography>
                  )}
                </Box>
              )}
            </Box>
          </CustomCard>
        </Grid>

        {/* Right Side: Tracking Checkpoints Timeline */}
        <Grid item xs={12} lg={8}>
          <CustomCard title="Live Tracking History & Milestones" subtitle="Chronological telemetry checkpoints reported by GPS, ports, and carrier webhooks">
            <CustomTimeline checkpoints={shipment.timeline || []} />
          </CustomCard>
        </Grid>
      </Grid>

      {/* Operator Milestone Update Modal */}
      <CustomModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record New Telemetry Milestone"
        actions={
          <>
            <Button onClick={() => setModalOpen(false)}>Cancel</Button>
            <CustomButton variant="contained" loading={isUpdating} onClick={handleUpdateStatus}>
              Post Milestone
            </CustomButton>
          </>
        }
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          <CustomSelect
            label="Shipment Milestone Status"
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as string)}
            options={[
              { label: 'Booking Created', value: 'BOOKING_CREATED' },
              { label: 'Picked Up', value: 'PICKED_UP' },
              { label: 'Received at Warehouse / CFS', value: 'RECEIVED_AT_WAREHOUSE' },
              { label: 'Departed from Origin', value: 'DEPARTED_FROM_ORIGIN' },
              { label: 'In Transit', value: 'IN_TRANSIT' },
              { label: 'Customs Clearance in Progress', value: 'CUSTOMS_CLEARANCE' },
              { label: 'Arrived at Destination Port/Hub', value: 'ARRIVED_AT_DESTINATION' },
              { label: 'Out for Delivery', value: 'OUT_FOR_DELIVERY' },
              { label: 'Delivered to Consignee', value: 'DELIVERED' },
            ]}
          />

          <CustomInput
            label="Current Location (City, Port or Facility)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Long Beach Port Terminal J, CA"
            required
          />

          <CustomInput
            label="Milestone Description / Telematics Log"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Vessel berthed; container discharged from crane to chassis"
            multiline
            rows={3}
            required
          />
        </Box>
      </CustomModal>
    </AppLayout>
  );
}

