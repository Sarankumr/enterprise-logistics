import React, { useEffect, useState, useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { logisticsService } from '../../services/logistics.service';
import { Shipment } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { AppInput, Card, EmptyState, PrimaryButton, StatusBadge, getStatusTone } from '../../components/ui';

const STATUS_FILTERS = ['ALL', 'IN_TRANSIT', 'CUSTOMS_CLEARANCE', 'BOOKING_CONFIRMED', 'DELIVERED'];

export const ShipmentsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors } = useBrand();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const list = await logisticsService.listShipments(search, statusFilter === 'ALL' ? undefined : statusFilter);
    setShipments(list);
  }, [search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader title="Shipments & Tracking" subtitle="Multi-Modal Freight Control" />

      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <AppInput
            placeholder="Search tracking #, origin, destination..."
            value={search}
            onChangeText={setSearch}
            containerStyle={{ flex: 1, marginBottom: 0 }}
          />
          <PrimaryButton
            title="New"
            small
            variant="accent"
            icon="add"
            onPress={() => navigation.navigate('CreateShipment')}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                onPress={() => setStatusFilter(st)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : colors.textSecondary, fontSize: 11, fontWeight: '700' }}>
                  {st.replace(/_/g, ' ')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        }
      >
        {shipments.length === 0 ? (
          <EmptyState icon="cube-outline" title="No shipments found" subtitle="Try adjusting your search or book a new shipment." />
        ) : (
          shipments.map((s) => (
            <TouchableOpacity
              key={s.id}
              activeOpacity={0.82}
              onPress={() => navigation.navigate('ShipmentDetail', { shipment: s })}
            >
              <Card style={{ marginBottom: 12 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>{s.trackingNumber}</Text>
                  <StatusBadge label={s.status} tone={getStatusTone(s.status)} />
                </View>

                <View style={[styles.route, { backgroundColor: colors.surfaceAlt }]}>
                  <Ionicons name="airplane-outline" size={14} color={colors.primary} />
                  <Text numberOfLines={1} style={{ color: colors.text, fontSize: 12, fontWeight: '600', flex: 1 }}>
                    {s.originAddress} → {s.destinationAddress}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                    {s.shippingMethod.replace(/_/g, ' ')}
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                    {s.weight ? `${s.weight.toLocaleString()} kg` : '—'}
                  </Text>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  filterRow: { gap: 8, paddingVertical: 10 },
  filterPill: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  route: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 9, borderRadius: 10, marginTop: 10 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
});
