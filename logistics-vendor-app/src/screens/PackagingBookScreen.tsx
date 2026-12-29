import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useOrderActions, usePackagingOptions, useRegionalPolicies } from '../hooks/useActions';
import { AppHeader, Button, Card, Input, SectionTitle } from '../components/ui';

const MODES = ['PARCEL_COURIER', 'AIR_CARGO', 'CONTAINER_LCL', 'CONTAINER_FCL'] as const;

export const PackagingBookScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, countryCode, stateCode } = useApp();
  const pkgQ = usePackagingOptions();
  const policiesQ = useRegionalPolicies();
  const { calculateQuote, createOrder } = useOrderActions();

  const [shippingMode, setShippingMode] = useState<(typeof MODES)[number]>('PARCEL_COURIER');
  const [packagingCode, setPackagingCode] = useState('BOX_STANDARD');
  const [originKey, setOriginKey] = useState(`${countryCode}-${stateCode}`);
  const [destKey, setDestKey] = useState('IN-MH');
  const [originAddress, setOriginAddress] = useState('Chennai Hub');
  const [destAddress, setDestAddress] = useState('Mumbai Depot');
  const [lengthCm, setLengthCm] = useState('40');
  const [widthCm, setWidthCm] = useState('30');
  const [heightCm, setHeightCm] = useState('25');
  const [weightKg, setWeightKg] = useState('12');
  const [cargoValue, setCargoValue] = useState('25000');
  const [description, setDescription] = useState('Boxed Retail Goods');
  const [fragile, setFragile] = useState(true);
  const [coldChain, setColdChain] = useState(false);
  const [quote, setQuote] = useState<any>(null);

  const [originCountry, originState] = originKey.split('-');
  const [destCountry, destState] = destKey.split('-');
  const volWeight = ((Number(lengthCm) || 0) * (Number(widthCm) || 0) * (Number(heightCm) || 0)) / 5000;

  const buildPayload = () => ({
    originCountry,
    originState,
    destCountry,
    destState,
    originAddress,
    destAddress,
    shippingMode,
    packagingCode,
    lengthCm: Number(lengthCm) || 30,
    widthCm: Number(widthCm) || 20,
    heightCm: Number(heightCm) || 15,
    weightKg: Number(weightKg) || 1,
    cargoValue: Number(cargoValue) || 0,
    fragile,
    coldChain,
    description,
  });

  const handleQuote = () => {
    calculateQuote.mutate(buildPayload(), {
      onSuccess: (data) => setQuote(data),
      onError: (e: any) => Alert.alert('Quote Failed', e?.message || 'Try again'),
    });
  };

  const handleBook = () => {
    createOrder.mutate(buildPayload(), {
      onSuccess: (order) => {
        Alert.alert('Order Created', `${order.orderNumber} ready for payment.`, [
          { text: 'Pay Now', onPress: () => navigation.navigate('Payments', { orderId: order.id }) },
        ]);
      },
      onError: (e: any) => Alert.alert('Booking Failed', e?.message || 'Try again'),
    });
  };

  const regions = (policiesQ.data || []).map((p: any) => ({
    key: `${p.countryCode}-${p.stateCode}`,
    label: `${p.stateCode}, ${p.countryCode} (${p.taxRegime} ${p.taxRatePct}%)`,
  }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Packaging & Parcel" subtitle="Volumetric weight + Regional GST Quote" />

      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 38 }} keyboardShouldPersistTaps="handled">
        <SectionTitle title="1. Select Packaging Type" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {(pkgQ.data || []).map((pkg: any) => {
            const active = packagingCode === pkg.code;
            return (
              <TouchableOpacity
                key={pkg.code}
                onPress={() => setPackagingCode(pkg.code)}
                style={[styles.pkgCard, { backgroundColor: active ? `${colors.primary}15` : colors.surface, borderColor: active ? colors.primary : colors.border }]}
              >
                <Ionicons name={pkg.icon || 'cube-outline'} size={24} color={colors.primary} />
                <Text numberOfLines={2} style={{ color: colors.text, fontWeight: '800', fontSize: 12.5, marginTop: 6 }}>{pkg.name}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 2 }}>{pkg.dimensionsCm} cm</Text>
                <Text style={{ color: colors.success, fontSize: 11, fontWeight: '700', marginTop: 2 }}>Max {pkg.maxWeightKg} kg</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <SectionTitle title="2. Origin & Destination Region (GST/VAT)" />
        <Card>
          <Text style={{ color: colors.textSecondary, fontSize: 11.5, fontWeight: '700', marginBottom: 6 }}>ORIGIN</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 10 }}>
            {regions.map((r) => (
              <TouchableOpacity
                key={`o-${r.key}`}
                onPress={() => setOriginKey(r.key)}
                style={[styles.chip, { backgroundColor: originKey === r.key ? colors.primary : colors.surfaceAlt }]}
              >
                <Text style={{ color: originKey === r.key ? '#FFF' : colors.text, fontSize: 11, fontWeight: '700' }}>{r.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={{ color: colors.textSecondary, fontSize: 11.5, fontWeight: '700', marginBottom: 6 }}>DESTINATION</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 10 }}>
            {regions.map((r) => (
              <TouchableOpacity
                key={`d-${r.key}`}
                onPress={() => setDestKey(r.key)}
                style={[styles.chip, { backgroundColor: destKey === r.key ? colors.accent : colors.surfaceAlt }]}
              >
                <Text style={{ color: destKey === r.key ? colors.accentText : colors.text, fontSize: 11, fontWeight: '700' }}>{r.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Input label="Origin Address" value={originAddress} onChangeText={setOriginAddress} />
          <Input label="Destination Address" value={destAddress} onChangeText={setDestAddress} />
        </Card>

        <SectionTitle title="3. Parcel Dimensions & Mode" />
        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {MODES.map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => setShippingMode(m)}
                style={[styles.chip, { backgroundColor: shippingMode === m ? colors.primary : colors.surfaceAlt }]}
              >
                <Text style={{ color: shippingMode === m ? '#FFF' : colors.text, fontSize: 11, fontWeight: '700' }}>
                  {m.replace(/_/g, ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Input label="L (cm)" value={lengthCm} onChangeText={setLengthCm} keyboardType="numeric" containerStyle={{ flex: 1 }} />
            <Input label="W (cm)" value={widthCm} onChangeText={setWidthCm} keyboardType="numeric" containerStyle={{ flex: 1 }} />
            <Input label="H (cm)" value={heightCm} onChangeText={setHeightCm} keyboardType="numeric" containerStyle={{ flex: 1 }} />
          </View>
          <Text style={{ color: colors.info, fontSize: 11.5, fontWeight: '700', marginBottom: 8 }}>
            Volumetric weight: {volWeight.toFixed(2)} kg (Chargeable = max actual vs volumetric)
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Input label="Weight (kg)" value={weightKg} onChangeText={setWeightKg} keyboardType="numeric" containerStyle={{ flex: 1 }} />
            <Input label="Cargo Value" value={cargoValue} onChangeText={setCargoValue} keyboardType="numeric" containerStyle={{ flex: 1 }} />
          </View>
          <Input label="Cargo Description" value={description} onChangeText={setDescription} />

          <View style={styles.switchRow}>
            <Text style={{ color: colors.text, fontWeight: '600' }}>Fragile Handling</Text>
            <Switch value={fragile} onValueChange={setFragile} trackColor={{ true: colors.accent }} />
          </View>
          <View style={styles.switchRow}>
            <Text style={{ color: colors.text, fontWeight: '600' }}>Cold-Chain (-20°C to +8°C)</Text>
            <Switch value={coldChain} onValueChange={setColdChain} trackColor={{ true: colors.accent }} />
          </View>

          <Button title="Calculate Regional Price & GST" variant="outline" icon="calculator-outline" loading={calculateQuote.isPending} onPress={handleQuote} style={{ marginTop: 10 }} />
        </Card>

        {quote ? (
          <Card style={{ marginTop: 12, borderColor: colors.accent, borderWidth: 2 }}>
            <Text style={{ color: colors.text, fontWeight: '900', fontSize: 15 }}>
              Live Quote ({quote.originRegion} → {quote.destRegion})
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
              Subtotal: {quote.currencySymbol}{quote.subtotal} · {quote.taxRegime}: {quote.currencySymbol}{quote.totalTax}
              {quote.isIntraState && quote.taxRegime === 'GST' ? ` (CGST ${quote.currencySymbol}${quote.cgst} + SGST ${quote.currencySymbol}${quote.sgst})` : quote.igst > 0 ? ` (IGST ${quote.currencySymbol}${quote.igst})` : ''}
            </Text>
            <Text style={{ color: colors.primary, fontSize: 24, fontWeight: '900', marginTop: 6 }}>
              {quote.currencySymbol}{quote.grandTotal}
            </Text>
            <Button title="Confirm Order & Proceed to Payment" variant="accent" icon="card-outline" loading={createOrder.isPending} onPress={handleBook} style={{ marginTop: 12 }} />
          </Card>
        ) : (
          <Button title="Create Order & Pay" variant="accent" icon="checkmark-circle-outline" loading={createOrder.isPending} onPress={handleBook} style={{ marginTop: 12 }} />
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  pkgCard: { width: 150, padding: 12, borderRadius: 14, borderWidth: 1.5 },
  chip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5 },
});
