import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../providers/AppContext';
import { useOrderActions, useOrderDetail } from '../hooks/useActions';
import { APP_VARIANT } from '../config/appVariant';
import { AppHeader, Button, Card, SectionTitle, StatusChip } from '../components/ui';
import { SkeletonCard } from '../components/Animations';

const VENDOR_ACTIONS = ['VENDOR_ACCEPTED', 'PACKAGING_IN_PROGRESS', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const CUSTOMER_ACTIONS = ['CANCELLED', 'DISPUTED'];

export const OrderDetailScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { colors, t } = useApp();
  const orderQ = useOrderDetail(route.params.id);
  const { updateOrderStatus } = useOrderActions();
  const o = orderQ.data;

  const handleStatus = (nextStatus: string) => {
    updateOrderStatus.mutate(
      { id: o.id, status: nextStatus, location: o.destAddress, note: `Updated via ${APP_VARIANT.appName}` },
      {
        onSuccess: () => Alert.alert('Status Updated', `${o.orderNumber} is now ${nextStatus.replace(/_/g, ' ')}.`),
        onError: (err: any) => Alert.alert('Error', err?.message || 'Could not update status'),
      }
    );
  };

  if (orderQ.isLoading || !o) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <AppHeader title="Order Detail" showBack onBack={() => navigation.goBack()} />
        <View style={{ padding: 16 }}>
          <SkeletonCard height={140} />
          <SkeletonCard height={200} />
        </View>
      </View>
    );
  }

  const p = o.pricing;
  const sym = p?.currencySymbol || '₹';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={o.orderNumber} subtitle={o.trackingNumber} showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 36 }}>
        <Card>
          <View style={styles.rowBetween}>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>Status & Route</Text>
            <StatusChip label={o.status} />
          </View>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600', marginTop: 8 }}>
            {o.originAddress} → {o.destAddress}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
            {o.packagingName} · {o.lengthCm}×{o.widthCm}×{o.heightCm} cm · {o.weightKg} kg
            {o.fragile ? ' · Fragile' : ''}{o.coldChain ? ' · Cold-Chain' : ''}
          </Text>
          {o.paymentStatus !== 'COMPLETED' && APP_VARIANT.appType === 'customer' ? (
            <Button
              title={`${t('pay_now')} (${sym}${p.grandTotal})`}
              variant="accent"
              icon="card-outline"
              onPress={() => navigation.navigate('Payments', { orderId: o.id })}
              style={{ marginTop: 12 }}
            />
          ) : null}
        </Card>

        <SectionTitle title={`Price & ${p.taxRegime} Breakdown (${p.originRegion} → ${p.destRegion})`} />
        <Card>
          <PriceLine label="Base Freight" value={`${sym}${p.baseFreight}`} />
          <PriceLine label="Packaging Fee" value={`${sym}${p.packagingFee}`} />
          <PriceLine label="Handling Fee" value={`${sym}${p.handlingFee}`} />
          <PriceLine label="Fuel Surcharge" value={`${sym}${p.fuelSurcharge}`} />
          <PriceLine label="Insurance" value={`${sym}${p.insuranceFee}`} />
          {p.customsFee > 0 ? <PriceLine label="Customs Duty" value={`${sym}${p.customsFee}`} /> : null}
          <PriceLine label="Subtotal" value={`${sym}${p.subtotal}`} bold />
          {p.cgst > 0 ? <PriceLine label={`CGST (${p.taxRatePct / 2}%)`} value={`${sym}${p.cgst}`} /> : null}
          {p.sgst > 0 ? <PriceLine label={`SGST (${p.taxRatePct / 2}%)`} value={`${sym}${p.sgst}`} /> : null}
          {p.igst > 0 ? <PriceLine label={`IGST (${p.taxRatePct}%)`} value={`${sym}${p.igst}`} /> : null}
          {p.otherTax > 0 ? <PriceLine label={`${p.taxRegime} (${p.taxRatePct}%)`} value={`${sym}${p.otherTax}`} /> : null}
          <PriceLine label="Grand Total" value={`${sym}${p.grandTotal}`} bold accent />
          <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 8 }}>
            SLA: {p.slaHours}h · Cancellation Fee: {p.cancellationFeePct}% · Refund Window: {p.refundWindowDays} days
          </Text>
        </Card>

        <SectionTitle title="Handle Status Actions" />
        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(APP_VARIANT.appType === 'vendor' ? VENDOR_ACTIONS : CUSTOMER_ACTIONS).map((st) => (
              <Button
                key={st}
                title={st.replace(/_/g, ' ')}
                small
                variant={o.status === st ? 'accent' : st === 'CANCELLED' ? 'danger' : 'outline'}
                loading={updateOrderStatus.isPending}
                onPress={() => handleStatus(st)}
              />
            ))}
          </View>
        </Card>

        <SectionTitle title="Timeline" />
        <Card>
          {(o.timeline || []).map((ev: any, idx: number) => (
            <View key={idx} style={styles.tlRow}>
              <View style={[styles.dot, { backgroundColor: idx === o.timeline.length - 1 ? colors.accent : colors.primary }]} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13 }}>{ev.status.replace(/_/g, ' ')}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{ev.actor} · {ev.location}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>{ev.note}</Text>
              </View>
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
};

const PriceLine: React.FC<{ label: string; value: string; bold?: boolean; accent?: boolean }> = ({ label, value, bold, accent }) => {
  const { colors } = useApp();
  return (
    <View style={[styles.rowBetween, { paddingVertical: 4 }]}>
      <Text style={{ color: bold ? colors.text : colors.textSecondary, fontWeight: bold ? '800' : '500', fontSize: 13 }}>{label}</Text>
      <Text style={{ color: accent ? colors.primary : colors.text, fontWeight: bold ? '900' : '700', fontSize: accent ? 16 : 13 }}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  tlRow: { flexDirection: 'row', gap: 10, paddingVertical: 7 },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
});
