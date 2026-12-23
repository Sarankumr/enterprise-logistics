import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBrand } from '../../whitelabel/BrandContext';
import { logisticsService } from '../../services/logistics.service';
import { ShippingMethod } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { AppInput, Card, PrimaryButton } from '../../components/ui';

const MODES: { id: ShippingMethod; label: string; rate: string }[] = [
  { id: 'CONTAINER_FCL', label: 'Ocean FCL', rate: '$0.18 / kg-km' },
  { id: 'CONTAINER_LCL', label: 'Ocean LCL', rate: '$0.28 / kg-km' },
  { id: 'AIR_CARGO', label: 'Air Cargo', rate: '$4.50 / kg' },
  { id: 'PARCEL_COURIER', label: 'Express Parcel', rate: '$8.20 / kg' },
];

export const CreateShipmentScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { brand, colors } = useBrand();
  const [method, setMethod] = useState<ShippingMethod>('CONTAINER_FCL');
  const [origin, setOrigin] = useState('Port of Singapore, SG');
  const [destination, setDestination] = useState('Port of Los Angeles, USA');
  const [weight, setWeight] = useState('1200');
  const [value, setValue] = useState('45000');
  const [description, setDescription] = useState('Palletized industrial cargo');
  const [submitting, setSubmitting] = useState(false);

  const estimatedCost = (() => {
    const w = Math.max(0, Number(weight) || 0);
    const mult = method === 'AIR_CARGO' ? 4.5 : method === 'PARCEL_COURIER' ? 8.2 : method === 'CONTAINER_LCL' ? 0.9 : 0.45;
    return Math.round(w * mult + 120);
  })();

  const handleCreate = async () => {
    if (!origin.trim() || !destination.trim()) {
      Alert.alert('Missing fields', 'Please provide both origin and destination.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await logisticsService.createShipment({
        originAddress: origin.trim(),
        destinationAddress: destination.trim(),
        shippingMethod: method,
        weight: Number(weight) || 1,
        cargoValue: Number(value) || 0,
        description: description.trim(),
      });
      Alert.alert('Shipment Booked', `Tracking #: ${created.trackingNumber}`, [
        { text: 'View Tracking', onPress: () => navigation.replace('ShipmentDetail', { shipment: created }) },
      ]);
    } catch (err: any) {
      Alert.alert('Booking Error', err?.message || 'Unable to create shipment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader title="Book Shipment" subtitle="Multi-Modal Freight Wizard" showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 10 }}>1. Shipping Mode</Text>
          <View style={styles.modeGrid}>
            {MODES.map((m) => {
              const active = method === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => setMethod(m.id)}
                  style={[
                    styles.modeCard,
                    {
                      backgroundColor: active ? `${colors.primary}14` : colors.surfaceAlt,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13 }}>{m.label}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 2 }}>{m.rate}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <AppInput label="Origin Port / Address" value={origin} onChangeText={setOrigin} />
          <AppInput label="Destination Port / Address" value={destination} onChangeText={setDestination} />

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <AppInput label="Weight (kg)" value={weight} onChangeText={setWeight} keyboardType="numeric" containerStyle={{ flex: 1 }} />
            <AppInput label={`Cargo Value (${brand.currency})`} value={value} onChangeText={setValue} keyboardType="numeric" containerStyle={{ flex: 1 }} />
          </View>

          <AppInput label="Cargo Description" value={description} onChangeText={setDescription} multiline />

          <View style={[styles.estimateBox, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Estimated Freight Quote</Text>
            <Text style={{ color: colors.primary, fontSize: 22, fontWeight: '900' }}>
              {brand.currency === 'EUR' ? '€' : '$'}{estimatedCost.toLocaleString()}
            </Text>
          </View>

          <PrimaryButton title="Confirm & Book Shipment" variant="accent" loading={submitting} onPress={handleCreate} icon="checkmark-circle-outline" />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  modeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  modeCard: { width: '48%', padding: 12, borderRadius: 12, borderWidth: 1.5 },
  estimateBox: { padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 14, alignItems: 'center' },
});
