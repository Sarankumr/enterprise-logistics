import React, { useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useOrderActions, useOrders } from '../hooks/useActions';
import { AppHeader, Button, Card, Input, StatusChip } from '../components/ui';
import { SkeletonCard } from '../components/Animations';

const FILTERS = ['ALL', 'BOOKING_CONFIRMED', 'VENDOR_ACCEPTED', 'PACKAGING_IN_PROGRESS', 'IN_TRANSIT', 'DELIVERED'];

const NEXT_STEP: Record<string, { label: string; next: string }> = {
  PENDING_PAYMENT: { label: 'Accept Load', next: 'VENDOR_ACCEPTED' },
  BOOKING_CONFIRMED: { label: 'Accept Load', next: 'VENDOR_ACCEPTED' },
  VENDOR_ACCEPTED: { label: 'Start Packing', next: 'PACKAGING_IN_PROGRESS' },
  PACKAGING_IN_PROGRESS: { label: 'Mark Picked Up', next: 'PICKED_UP' },
  PICKED_UP: { label: 'Dispatch Transit', next: 'IN_TRANSIT' },
  IN_TRANSIT: { label: 'Out for Delivery', next: 'OUT_FOR_DELIVERY' },
  OUT_FOR_DELIVERY: { label: 'Mark Delivered', next: 'DELIVERED' },
};

export const OrdersScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useApp();
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const ordersQ = useOrders(status, search);
  const { updateOrderStatus } = useOrderActions();

  const orders = ordersQ.data || [];

  const handleAdvance = (order: any, nextStatus: string) => {
    updateOrderStatus.mutate(
      { id: order.id, status: nextStatus, location: order.destAddress, note: `Advanced by Carrier App` },
      {
        onSuccess: () => Alert.alert('Updated', `${order.orderNumber} → ${nextStatus.replace(/_/g, ' ')}`),
        onError: (e: any) => Alert.alert('Error', e?.message || 'Could not update'),
      }
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Dispatch Queue" subtitle="One-tap carrier order & status handling" />

      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <Input
          placeholder="Search order #, tracking #, city..."
          value={search}
          onChangeText={setSearch}
          containerStyle={{ marginBottom: 6 }}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingVertical: 6 }}>
          {FILTERS.map((f) => {
            const active = status === f;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setStatus(f)}
                style={[styles.pill, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}
              >
                <Text style={{ color: active ? '#FFF' : colors.textSecondary, fontSize: 11, fontWeight: '800' }}>
                  {f.replace(/_/g, ' ')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 100 + insets.bottom }}
        refreshControl={<RefreshControl refreshing={ordersQ.isRefetching} onRefresh={() => { void ordersQ.refetch(); }} />}
      >
        {ordersQ.isLoading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : orders.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
            <Ionicons name="cube-outline" size={32} color={colors.textSecondary} />
            <Text style={{ color: colors.text, fontWeight: '700', marginTop: 8 }}>No dispatches match</Text>
          </Card>
        ) : (
          orders.map((o: any) => {
            const step = NEXT_STEP[o.status];
            return (
              <Card key={o.id} style={{ marginBottom: 12 }}>
                <TouchableOpacity onPress={() => navigation.navigate('OrderDetail', { id: o.id })}>
                  <View style={styles.rowBetween}>
                    <View>
                      <Text style={{ color: colors.text, fontWeight: '900', fontSize: 15 }}>{o.orderNumber}</Text>
                      <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>{o.trackingNumber} · {o.shippingMode.replace(/_/g, ' ')}</Text>
                    </View>
                    <StatusChip label={o.status} />
                  </View>

                  <View style={[styles.routeBox, { backgroundColor: colors.surfaceAlt }]}>
                    <Ionicons name="radio-button-on" size={12} color={colors.accent} />
                    <Text numberOfLines={1} style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', flex: 1 }}>
                      {o.originAddress} → {o.destAddress}
                    </Text>
                  </View>

                  <View style={[styles.rowBetween, { marginTop: 9 }]}>
                    <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>
                      {o.packagingName} · {o.weightKg} kg
                    </Text>
                    <Text style={{ color: colors.text, fontWeight: '900', fontSize: 14.5 }}>
                      {o.pricing?.currencySymbol}{o.pricing?.grandTotal?.toLocaleString()}
                    </Text>
                  </View>
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                  <Button
                    title="Details"
                    small
                    variant="outline"
                    onPress={() => navigation.navigate('OrderDetail', { id: o.id })}
                    style={{ flex: 0.7 }}
                  />
                  {step ? (
                    <Button
                      title={step.label}
                      small
                      variant="accent"
                      icon="arrow-forward-circle-outline"
                      loading={updateOrderStatus.isPending}
                      onPress={() => handleAdvance(o, step.next)}
                      style={{ flex: 1.3 }}
                    />
                  ) : null}
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  routeBox: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 10, borderRadius: 11, marginTop: 10 },
});
