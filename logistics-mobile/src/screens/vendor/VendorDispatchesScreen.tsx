import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { vendorService } from '../../services/vendor.service';
import { FleetUnit, VendorDispatch } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { Card, PrimaryButton, StatusBadge, getStatusTone } from '../../components/ui';

export const VendorDispatchesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { brand, colors } = useBrand();
  const [tab, setTab] = useState<'dispatches' | 'fleet'>('dispatches');
  const [dispatches, setDispatches] = useState<VendorDispatch[]>([]);
  const [fleet, setFleet] = useState<FleetUnit[]>([]);

  useEffect(() => {
    (async () => {
      const ws = await vendorService.getWorkspace();
      setDispatches(ws.dispatches || []);
      setFleet(ws.fleet || []);
    })();
  }, []);

  const advanceLoad = (id: string, nextStatus: string) => {
    setDispatches((prev) => prev.map((d) => (d.id === id ? { ...d, status: nextStatus } : d)));
    Alert.alert('Status Updated', `Dispatch load transitioned to ${nextStatus.replace(/_/g, ' ')}.`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader title="Dispatches & Fleet" subtitle="Vendor Carrier Operations" showBack onBack={() => navigation.goBack()} />

      <View style={styles.tabWrap}>
        <TouchableOpacity
          onPress={() => setTab('dispatches')}
          style={[
            styles.tabBtn,
            { backgroundColor: tab === 'dispatches' ? colors.primary : colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={{ color: tab === 'dispatches' ? '#FFFFFF' : colors.text, fontWeight: '700', fontSize: 13 }}>
            Loads ({dispatches.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTab('fleet')}
          style={[
            styles.tabBtn,
            { backgroundColor: tab === 'fleet' ? colors.primary : colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={{ color: tab === 'fleet' ? '#FFFFFF' : colors.text, fontWeight: '700', fontSize: 13 }}>
            Fleet Telematics ({fleet.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {tab === 'dispatches'
          ? dispatches.map((d) => (
              <Card key={d.id} style={{ marginBottom: 12 }}>
                <View style={styles.topRow}>
                  <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>{d.loadNumber}</Text>
                  <StatusBadge label={d.status} tone={getStatusTone(d.status)} />
                </View>
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>{d.cargoType}</Text>

                <View style={[styles.routeBox, { backgroundColor: colors.surfaceAlt }]}>
                  <View style={styles.routeLine}>
                    <Ionicons name="radio-button-on" size={14} color={colors.success} />
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600', flex: 1 }}>{d.origin}</Text>
                  </View>
                  <View style={styles.routeLine}>
                    <Ionicons name="location" size={14} color={colors.error} />
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600', flex: 1 }}>{d.destination}</Text>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                    Weight: {(d.weightKg / 1000).toFixed(1)}t
                  </Text>
                  <Text style={{ color: colors.success, fontSize: 14, fontWeight: '800' }}>
                    {brand.currency === 'EUR' ? '€' : '$'}{d.payoutAmount.toLocaleString()}
                  </Text>
                </View>

                {d.status !== 'DELIVERED' ? (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                    {d.status === 'ASSIGNED' || d.status === 'READY_FOR_DISPATCH' ? (
                      <PrimaryButton
                        title="Accept & Depart"
                        small
                        icon="play-outline"
                        onPress={() => advanceLoad(d.id, 'IN_TRANSIT')}
                        style={{ flex: 1 }}
                      />
                    ) : (
                      <PrimaryButton
                        title="Mark Delivered (POD)"
                        small
                        variant="accent"
                        icon="checkmark-done-outline"
                        onPress={() => advanceLoad(d.id, 'DELIVERED')}
                        style={{ flex: 1 }}
                      />
                    )}
                  </View>
                ) : null}
              </Card>
            ))
          : fleet.map((unit) => (
              <Card key={unit.id} style={{ marginBottom: 12 }}>
                <View style={styles.topRow}>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800', flex: 1 }}>{unit.unitNumber}</Text>
                  <StatusBadge label={unit.telematicsStatus} tone={getStatusTone(unit.telematicsStatus)} />
                </View>
                <View style={{ marginTop: 10, gap: 6 }}>
                  <View style={styles.infoRow}>
                    <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
                    <Text style={{ color: colors.text, fontSize: 13 }}>{unit.driverName} · {unit.driverPhone}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons name="navigate-outline" size={14} color={colors.primary} />
                    <Text style={{ color: colors.text, fontSize: 13, flex: 1 }}>{unit.currentGps}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons name="speedometer-outline" size={14} color={colors.info} />
                    <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{unit.speedMph} mph</Text>
                  </View>
                </View>
              </Card>
            ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  tabWrap: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 12 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  scroll: { padding: 16, paddingBottom: 32 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  routeBox: { borderRadius: 12, padding: 10, marginTop: 10, gap: 8 },
  routeLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
