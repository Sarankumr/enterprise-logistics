'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Divider,
  Alert,
  useTheme,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { AppLayout } from '../../../../components/layout/AppLayout';
import { RoleGuard } from '../../../../components/layout/RoleGuard';
import {
  CustomButton,
  CustomInput,
  CustomSelect,
  CustomDatePicker,
  CustomStepper,
  CustomBreadcrumbs,
} from '../../../../components/common';
import { useCreateShipmentMutation } from '../../../../services/api/shipmentsApi';
import { showToast } from '../../../../store/slices/uiSlice';
import DirectionsBoatIcon from '@mui/icons-material/DirectionsBoat';
import FlightIcon from '@mui/icons-material/Flight';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const STEPS = ['Select Mode', 'Origin & Destination', 'Cargo Specifications', 'Review & Book'];

export default function NewShipmentPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [createShipmentMutation, { isLoading }] = useCreateShipmentMutation();

  const [activeStep, setActiveStep] = useState(1); // Default to Step 2 to match user's screenshot
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    shippingMethod: 'CONTAINER_FCL',
    originCountry: 'CN',
    originCity: 'Shanghai',
    originAddress: 'Port of Shanghai Terminal 4',
    destinationCountry: 'US',
    destinationCity: 'Los Angeles',
    destinationAddress: 'Pier J, Port of Long Beach',
    totalWeightKg: 18500,
    totalVolumeCbm: 65.5,
    declaredValue: 95000,
    currency: 'USD',
    shippingCost: 4500,
    customsDutyCost: 2800,
    insuranceCost: 350,
    // Sub-modal specific
    containerType: 'DRY_40FT',
    carrierLine: 'Maersk Line',
    vesselName: 'Maersk Mc-Kinney Moller',
    courierPartner: 'DHL Express',
    airlineName: 'Emirates SkyCargo',
    flightNumber: 'EK-902',
    estimatedDepartureDate: '2026-11-03',
    estimatedArrivalDate: '2026-11-21',
  });

  const handleNext = () => {
    setActiveStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    setActiveStep((prev) => Math.max(prev - 1, 0));
  };

  const handleFinalBooking = async () => {
    setErrorMsg(null);
    try {
      const response = await createShipmentMutation(formData).unwrap();
      if (response.success && response.data) {
        dispatch(
          showToast({
            message: `Shipment booked successfully! Tracking #: ${response.data.trackingNumber}`,
            severity: 'success',
          })
        );
        router.push(`/shipments/tracking/${response.data.trackingNumber}`);
      }
    } catch (err: any) {
      setErrorMsg(err?.data?.error?.message || 'Failed to complete shipment booking.');
    }
  };

  return (
    <AppLayout>
      <RoleGuard>
        <CustomBreadcrumbs
          items={[
            { label: 'Shipments', href: '/shipments' },
            { label: 'New Shipment Booking Wizard' },
          ]}
        />

        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" fontWeight={800} color="text.primary" letterSpacing="-0.02em">
            Create Freight Booking
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Multi-modal international container, air cargo, and courier booking wizard
          </Typography>
        </Box>

        {/* Standalone Stepper Card */}
        <CustomStepper steps={STEPS} activeStep={activeStep} />

        {errorMsg && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: '20px' }}>
            {errorMsg}
          </Alert>
        )}

        {/* Step 1: Mode Selection */}
        {activeStep === 0 && (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: '28px',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
              boxShadow: isDark ? '0 8px 30px rgba(0, 0, 0, 0.4)' : '0 4px 20px rgba(0, 0, 0, 0.03)',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
              Step 1: Choose Transportation Mode
            </Typography>
            <Grid container spacing={3}>
              {[
                {
                  id: 'CONTAINER_FCL',
                  title: 'Ocean FCL (Full Container Load)',
                  desc: 'Standard 20FT, 40FT and 40FT High Cube sea containers for heavy industrial freight.',
                  icon: <DirectionsBoatIcon sx={{ fontSize: 36, color: 'primary.main' }} />,
                },
                {
                  id: 'CONTAINER_LCL',
                  title: 'Ocean LCL (Less than Container Load)',
                  desc: 'Consolidated sea container sharing for smaller commercial palletized shipments.',
                  icon: <DirectionsBoatIcon sx={{ fontSize: 36, color: 'secondary.main' }} />,
                },
                {
                  id: 'AIR_CARGO',
                  title: 'International Air Cargo',
                  desc: 'Expedited air waybill freight for urgent, high-value, or temperature-sensitive goods.',
                  icon: <FlightIcon sx={{ fontSize: 36, color: 'info.main' }} />,
                },
                {
                  id: 'PARCEL_COURIER',
                  title: 'Parcel & Express Courier',
                  desc: 'Door-to-door parcel delivery with integrated courier tracking and signature upon delivery.',
                  icon: <LocalShippingIcon sx={{ fontSize: 36, color: 'success.main' }} />,
                },
              ].map((m) => {
                const isSelected = formData.shippingMethod === m.id;
                return (
                  <Grid item xs={12} sm={6} key={m.id}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        cursor: 'pointer',
                        borderRadius: '24px',
                        border: isSelected ? '2px solid' : '1px solid',
                        borderColor: isSelected ? (isDark ? '#818CF8' : '#0F172A') : (isDark ? 'rgba(255, 255, 255, 0.1)' : '#E2E8F0'),
                        backgroundColor: isSelected
                          ? (isDark ? 'rgba(99, 102, 241, 0.14)' : '#F8FAFC')
                          : (isDark ? 'rgba(255, 255, 255, 0.02)' : '#FFFFFF'),
                        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                        '&:hover': {
                          borderColor: isDark ? '#818CF8' : '#0F172A',
                          transform: 'translateY(-2px)',
                        },
                      }}
                      onClick={() => setFormData({ ...formData, shippingMethod: m.id })}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
                        {m.icon}
                        <Typography variant="h6" fontWeight={800} color="text.primary">
                          {m.title}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {m.desc}
                      </Typography>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Paper>
        )}

        {/* Step 2: Route & Addresses - Matches Image 4 Exactly */}
        {activeStep === 1 && (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: '28px',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
              boxShadow: isDark ? '0 8px 30px rgba(0, 0, 0, 0.4)' : '0 4px 20px rgba(0, 0, 0, 0.03)',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
              Step 2: Origin & Destination Routing
            </Typography>
            <Grid container spacing={4}>
              {/* Origin Consignor Column */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
                  Origin Consignor / Loading Port
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <CustomInput
                    label="Origin Country Code"
                    value={formData.originCountry}
                    onChange={(e) => setFormData({ ...formData, originCountry: e.target.value })}
                  />
                  <CustomInput
                    label="Origin City / Port"
                    value={formData.originCity}
                    onChange={(e) => setFormData({ ...formData, originCity: e.target.value })}
                  />
                  <CustomInput
                    label="Pickup / Terminal Street Address"
                    value={formData.originAddress}
                    onChange={(e) => setFormData({ ...formData, originAddress: e.target.value })}
                  />
                  <CustomDatePicker
                    label="Estimated Departure Date"
                    value={formData.estimatedDepartureDate}
                    onChange={(val) => setFormData({ ...formData, estimatedDepartureDate: val })}
                  />
                </Box>
              </Grid>

              {/* Destination Consignee Column */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 2 }}>
                  Destination Consignee / Discharge Port
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <CustomInput
                    label="Destination Country Code"
                    value={formData.destinationCountry}
                    onChange={(e) => setFormData({ ...formData, destinationCountry: e.target.value })}
                  />
                  <CustomInput
                    label="Destination City / Port"
                    value={formData.destinationCity}
                    onChange={(e) => setFormData({ ...formData, destinationCity: e.target.value })}
                  />
                  <CustomInput
                    label="Delivery / Terminal Address"
                    value={formData.destinationAddress}
                    onChange={(e) => setFormData({ ...formData, destinationAddress: e.target.value })}
                  />
                  <CustomDatePicker
                    label="Estimated Arrival Date"
                    value={formData.estimatedArrivalDate}
                    onChange={(val) => setFormData({ ...formData, estimatedArrivalDate: val })}
                  />
                </Box>
              </Grid>
            </Grid>
          </Paper>
        )}

        {/* Step 3: Cargo Specifications */}
        {activeStep === 2 && (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: '28px',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
              boxShadow: isDark ? '0 8px 30px rgba(0, 0, 0, 0.4)' : '0 4px 20px rgba(0, 0, 0, 0.03)',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
              Step 3: Consignment & Modal Specifications
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <CustomInput
                  label="Total Weight (kg)"
                  type="number"
                  value={formData.totalWeightKg}
                  onChange={(e) => setFormData({ ...formData, totalWeightKg: Number(e.target.value) })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomInput
                  label="Total Volume (CBM)"
                  type="number"
                  value={formData.totalVolumeCbm}
                  onChange={(e) => setFormData({ ...formData, totalVolumeCbm: Number(e.target.value) })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <CustomInput
                  label="Declared Commercial Value ($ USD)"
                  type="number"
                  value={formData.declaredValue}
                  onChange={(e) => setFormData({ ...formData, declaredValue: Number(e.target.value) })}
                />
              </Grid>

              {formData.shippingMethod.includes('CONTAINER') && (
                <>
                  <Grid item xs={12} sm={4}>
                    <CustomSelect
                      label="Container Type"
                      value={formData.containerType}
                      onChange={(e) => setFormData({ ...formData, containerType: e.target.value as string })}
                      options={[
                        { label: '20 FT Standard Dry', value: 'DRY_20FT' },
                        { label: '40 FT Standard Dry', value: 'DRY_40FT' },
                        { label: '40 FT High Cube (9ft 6in)', value: 'HIGH_CUBE_40FT' },
                        { label: '40 FT Reefer Refrigerated', value: 'REEFER_40FT' },
                      ]}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <CustomInput
                      label="Carrier Ocean Line"
                      value={formData.carrierLine}
                      onChange={(e) => setFormData({ ...formData, carrierLine: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <CustomInput
                      label="Vessel Name"
                      value={formData.vesselName}
                      onChange={(e) => setFormData({ ...formData, vesselName: e.target.value })}
                    />
                  </Grid>
                </>
              )}

              {formData.shippingMethod === 'AIR_CARGO' && (
                <>
                  <Grid item xs={12} sm={6}>
                    <CustomInput
                      label="Airline Partner"
                      value={formData.airlineName}
                      onChange={(e) => setFormData({ ...formData, airlineName: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CustomInput
                      label="Flight Number"
                      value={formData.flightNumber}
                      onChange={(e) => setFormData({ ...formData, flightNumber: e.target.value })}
                    />
                  </Grid>
                </>
              )}

              {formData.shippingMethod === 'PARCEL_COURIER' && (
                <Grid item xs={12} sm={6}>
                  <CustomSelect
                    label="Courier Partner"
                    value={formData.courierPartner}
                    onChange={(e) => setFormData({ ...formData, courierPartner: e.target.value as string })}
                    options={[
                      { label: 'DHL Express', value: 'DHL Express' },
                      { label: 'FedEx International', value: 'FedEx' },
                      { label: 'UPS Worldwide', value: 'UPS' },
                    ]}
                  />
                </Grid>
              )}
            </Grid>
          </Paper>
        )}

        {/* Step 4: Review & Book */}
        {activeStep === 3 && (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: '28px',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
              boxShadow: isDark ? '0 8px 30px rgba(0, 0, 0, 0.4)' : '0 4px 20px rgba(0, 0, 0, 0.03)',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
              Step 4: Commercial Summary & Booking Confirmation
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={7}>
                <Typography variant="subtitle1" fontWeight={800} color="text.primary" gutterBottom>
                  Routing & Consignment Overview
                </Typography>
                <Box
                  sx={{
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
                    p: 3,
                    borderRadius: '20px',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                  }}
                >
                  <Typography variant="body2" sx={{ mb: 1.25 }}>
                    <strong>Mode:</strong> {formData.shippingMethod.replace(/_/g, ' ')}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1.25 }}>
                    <strong>Route:</strong> {formData.originCity} ({formData.originCountry}) →{' '}
                    {formData.destinationCity} ({formData.destinationCountry})
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1.25 }}>
                    <strong>Weight & Volume:</strong> {formData.totalWeightKg} kg • {formData.totalVolumeCbm} CBM
                  </Typography>
                  <Typography variant="body2">
                    <strong>Declared Commercial Value:</strong> ${formData.declaredValue.toLocaleString()} USD
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} md={5}>
                <Typography variant="subtitle1" fontWeight={800} color="text.primary" gutterBottom>
                  Cost Calculation
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 3,
                    borderRadius: '20px',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.25 }}>
                    <Typography variant="body2" color="text.secondary">Freight Charges</Typography>
                    <Typography variant="body2" fontWeight={700}>${formData.shippingCost.toFixed(2)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.25 }}>
                    <Typography variant="body2" color="text.secondary">Est. Customs Duties</Typography>
                    <Typography variant="body2" fontWeight={700}>${formData.customsDutyCost.toFixed(2)}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                    <Typography variant="body2" color="text.secondary">Cargo Marine Insurance</Typography>
                    <Typography variant="body2" fontWeight={700}>${formData.insuranceCost.toFixed(2)}</Typography>
                  </Box>
                  <Divider sx={{ my: 1.5 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Typography variant="subtitle1" fontWeight={800} color="text.primary">Total Payable</Typography>
                    <Typography variant="subtitle1" fontWeight={800} color="primary.main">
                      ${(formData.shippingCost + formData.customsDutyCost + formData.insuranceCost).toFixed(2)} USD
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        )}

        {/* Wizard Footer Controls */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3.5 }}>
          <CustomButton
            variant="outlined"
            onClick={handleBack}
            disabled={activeStep === 0}
            sx={{
              borderRadius: '24px',
              px: 3.5,
              py: 1.2,
              fontWeight: 700,
            }}
          >
            Back
          </CustomButton>

          {activeStep < STEPS.length - 1 ? (
            <CustomButton
              variant="contained"
              onClick={handleNext}
              sx={{
                borderRadius: '24px',
                px: 4,
                py: 1.2,
                backgroundColor: isDark ? '#6366F1' : '#0F172A',
                '&:hover': {
                  backgroundColor: isDark ? '#4F46E5' : '#1E293B',
                },
              }}
            >
              Continue to {STEPS[activeStep + 1]}
            </CustomButton>
          ) : (
            <CustomButton
              variant="contained"
              color="success"
              loading={isLoading}
              onClick={handleFinalBooking}
              sx={{
                borderRadius: '24px',
                px: 4,
                py: 1.2,
              }}
            >
              Confirm & Book Shipment
            </CustomButton>
          )}
        </Box>
      </RoleGuard>
    </AppLayout>
  );
}
