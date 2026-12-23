import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBrand } from '../../whitelabel/BrandContext';
import { useAuth } from '../../context/AuthContext';
import { logisticsService } from '../../services/logistics.service';
import { Shipment } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { Card, PrimaryButton, SectionHeader, StatusBadge, getStatusTone } from '../../components/ui';

const NEXT_MILESTONES = ['PICKED_UP', 'IN_TRANSIT', 'CUSTOMS_CLEARANCE', 'OUT_FOR_DELIVERY', 'DELIVERED'];

export const ShipmentDetailScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { brand, colors } = useBrand();
  const { primaryRole } = useAuth();
  const [shipment, setShipment] = useState<Shipment>(route.params.shipment);

  const canUpdateStatus = ['SUPER_ADMIN', 'ADMIN', 'LOGISTICS_OPERATOR', 'WAREHOUSE_MANAGER'].includes(primaryRole);

  const handleUpdate = async (nextStatus: string) => {
    try {
      const updated = await logisticsService.updateShipmentStatus(
        shipment.id,
        nextStatus,
        shipment.destinationAddress,
        `Milestone updated via ${brand.shortName} Mobile`
      );
      setShipment(updated);
      Alert.alert('Updated', `Status changed to ${nextStatus.replace(/_/g, ' ')}.`);
    } catch (err: any) {
      Alert.alert('Update Failed', err?.message || 'Unable to update milestone.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader
        title={shipment.trackingNumber}
        subtitle={shipment.shippingMethod.replace(/_/g, ' ')}
        showBack
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <View style={styles.rowBetween}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>Shipment Summary</Text>
            <StatusBadge label={shipment.status} tone={getStatusTone(shipment.status)} />
          </View>
          <View style={{ marginTop: 12, gap: 6 }}>
            <Row label="Origin" value={shipment.originAddress} />
            <Row label="Destination" value={shipment.destinationAddress} />
            <Row label="Weight" value={shipment.weight ? `${shipment.weight.toLocaleString()} kg` : '—'} />
            <Row
              label="Cargo Value"
              value={shipment.cargoValue ? `${brand.currency === 'EUR' ? '€' : '$'}${shipment.cargoValue.toLocaleString()}` : '—'}
            />
            <Row label="Description" value={shipment.description || '—'} />
          </View>
        </Card>

        {canUpdateStatus ? (
          <>
            <SectionHeader title="Update Milestone" />
            <Card>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {NEXT_MILESTONES.map((st) => (
                  <PrimaryButton
                    key={st}
                    title={st.replace(/_/g, ' ')}
                    small
                    variant={shipment.status === st ? 'accent' : 'outline'}
                    onPress={() => handleUpdate(st)}
                  />
                ))}
              </View>
            </Card>
          </>
        ) : null}

        <SectionHeader title="Tracking Timeline" />
        <Card>
          {(shipment.events || []).length === 0 ? (
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Initial booking recorded. Telemetry checkpoints pending.</Text>
          ) : (
            (shipment.events || []).map((ev, idx) => (
              <View key={ev.id || idx} style={styles.timelineRow}>
                <View style={styles.dotCol}>
                  <View style={[styles.dot, { backgroundColor: idx === (shipment.events || []).length - 1 ? colors.accent : colors.primary }]} />
                  {idx < (shipment.events || []).length - 1 ? (
                    <View style={[styles.line, { backgroundColor: colors.border }]} />
                  ) : null}
                </View>
                <View style={{ flex: 1, paddingBottom: 14 }}>
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13 }}>{ev.status.replace(/_/g, ' ')}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>{ev.location}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 2 }}>{ev.note}</Text>
                </View>
              </View>
            ))
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const { colors } = useBrand();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{label}</Text>
      <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700', flex: 1, textAlign: 'right' }}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timelineRow: { flexDirection: 'row', gap: 12 },
  dotCol: { alignItems: 'center', width: 14 },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 3 },
  line: { width: 2, flex: 1, marginTop: 4 },
});
