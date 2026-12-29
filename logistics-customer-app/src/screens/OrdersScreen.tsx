import React, { useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useOrderActions, useOrders } from '../hooks/useActions';
import { AppHeader, Button, Card, Input, StatusChip } from '../components/ui';
import { SkeletonCard } from '../components/Animations';

const FILTERS = ['ALL', 'PENDING_PAYMENT', 'BOOKING_CONFIRMED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'];

export const OrdersScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useApp();
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const ordersQ = useOrders(status, search);
  const { reorderOrder } = useOrderActions();
  const orders = ordersQ.data || [];

  const handleReorder = (orderId: string) => {
    reorderOrder.mutate(orderId, {
      onSuccess: (created) => {
        Alert.alert('Order Reordered', `${created.orderNumber} created. Proceed to payment?`, [
          { text: 'Later', style: 'cancel' },
          { text: 'Pay Now', onPress: () => navigation.navigate('Payments', { orderId: created.id }) },
        ]);
      },
      onError: (e: any) => Alert.alert('Error', e?.message || 'Reorder failed'),
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="My Orders" subtitle="Track, pay, invoice & one-tap reorder" />

      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <Input placeholder="Search order #, tracking #, city..." value={search} onChangeText={setSearch} containerStyle={{ marginBottom: 6 }} />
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
            <Text style={{ color: colors.text, fontWeight: '700', marginTop: 8 }}>No orders found</Text>
          </Card>
        ) : (
          orders.map((o: any) => (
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
                  <Ionicons name="location-outline" size={14} color={colors.accent} />
                  <Text numberOfLines={1} style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', flex: 1 }}>
                    {o.originAddress} → {o.destAddress}
                  </Text>
                </View>

                <View style={[styles.rowBetween, { marginTop: 9 }]}>
                  <StatusChip label={`PAY: ${o.paymentStatus}`} />
                  <Text style={{ color: colors.text, fontWeight: '900', fontSize: 15 }}>
                    {o.pricing?.currencySymbol}{o.pricing?.grandTotal?.toLocaleString()}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <Button
                  title="Track"
                  small
                  variant="outline"
                  icon="navigate-outline"
                  onPress={() => navigation.navigate('OrderDetail', { id: o.id })}
                  style={{ flex: 1 }}
                />
                {o.paymentStatus !== 'COMPLETED' ? (
                  <Button
                    title="Pay Now"
                    small
                    variant="accent"
                    icon="card-outline"
                    onPress={() => navigation.navigate('Payments', { orderId: o.id })}
                    style={{ flex: 1 }}
                  />
                ) : (
                  <Button
                    title="Reorder"
                    small
                    variant="soft"
                    icon="repeat-outline"
                    loading={reorderOrder.isPending}
                    onPress={() => handleReorder(o.id)}
                    style={{ flex: 1 }}
                  />
                )}
              </View>
            </Card>
          ))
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
