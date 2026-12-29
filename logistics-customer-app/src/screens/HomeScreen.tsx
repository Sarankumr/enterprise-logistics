import React, { useState } from 'react';
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useAnalyticsSummary, useOrderActions, useOrders, useRegionalPolicies } from '../hooks/useActions';
import { AppHeader, Button, Card, Input, SectionTitle, StatusChip } from '../components/ui';
import {
  AnimatedPressable,
  AnimatedProgressBar,
  FadeInView,
  LivePulseDot,
  SkeletonCard,
  StaggerItem,
} from '../components/Animations';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark, user, countryCode, stateCode, appConfig } = useApp();
  const [trackQuery, setTrackQuery] = useState('');

  const ordersQ = useOrders('ALL', '');
  const analyticsQ = useAnalyticsSummary();
  const policyQ = useRegionalPolicies(countryCode, stateCode);
  const { reorderOrder } = useOrderActions();

  const orders = ordersQ.data || [];
  const activePolicy = policyQ.data?.[0];
  const pendingPayOrders = orders.filter((o: any) => o.paymentStatus !== 'COMPLETED');
  const activeShipment = orders.find((o: any) => o.status === 'IN_TRANSIT') || orders[0];

  const handleTrack = () => {
    const q = trackQuery.trim().toLowerCase();
    if (!q) {
      navigation.navigate('OrdersTab');
      return;
    }
    const found = orders.find(
      (o: any) => o.orderNumber.toLowerCase().includes(q) || o.trackingNumber.toLowerCase().includes(q)
    );
    if (found) {
      navigation.navigate('OrderDetail', { id: found.id });
    } else {
      Alert.alert('Not Found', `No shipment matched "${trackQuery}".`);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title={`Hi, ${user?.firstName || 'Shipper'}`}
        subtitle={`${stateCode}, ${countryCode} · ${activePolicy ? `${activePolicy.taxRegime} ${activePolicy.taxRatePct}%` : 'Live Express'}`}
        rightIcon="notifications-outline"
        onRightPress={() => navigation.navigate('Notifications')}
      />

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 100 + insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={ordersQ.isRefetching}
            onRefresh={() => {
              void ordersQ.refetch();
              void analyticsQ.refetch();
            }}
          />
        }
      >
        {appConfig?.updateAvailable && !appConfig?.mustUpdate ? (
          <Card
            flat
            style={{
              backgroundColor: isDark ? '#0F2744' : '#EFF6FF',
              borderColor: isDark ? '#1D4ED8' : '#BFDBFE',
              marginBottom: 12,
              paddingVertical: 12,
              paddingHorizontal: 14,
            }}
          >
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13 }}>Update v{appConfig.latestVersion} available</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 11.5, marginTop: 2 }}>{appConfig.releaseNotes}</Text>
              </View>
              <Button title="Update" small onPress={() => appConfig.storeUrl && Linking.openURL(appConfig.storeUrl)} />
            </View>
          </Card>
        ) : null}

        {/* Tracking Hero Card */}
        <FadeInView>
          <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary, padding: 18 }}>
            <Text style={styles.eyebrow}>INSTANT LIVE TRACKING</Text>
            <Text style={styles.heroTitle}>Where is your parcel?</Text>
            <View style={styles.trackRow}>
              <Input
                placeholder="Enter ORD-2026-... or TRK-..."
                value={trackQuery}
                onChangeText={setTrackQuery}
                containerStyle={{ flex: 1, marginBottom: 0 }}
                style={{ backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.24)', color: '#FFF' }}
                placeholderTextColor="rgba(255,255,255,0.65)"
                onSubmitEditing={handleTrack}
              />
              <TouchableOpacity onPress={handleTrack} style={[styles.trackBtn, { backgroundColor: colors.accent }]}>
                <Ionicons name="search" size={20} color="#FFF" />
              </TouchableOpacity>
            </View>

            <View style={styles.heroActionRow}>
              <Button
                title="Pack & Ship"
                variant="accent"
                small
                icon="add-circle-outline"
                onPress={() => navigation.navigate('BookTab')}
                style={{ flex: 1 }}
              />
              <Button
                title="GST Quote"
                variant="glass"
                small
                icon="calculator-outline"
                onPress={() => navigation.navigate('BookTab')}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        </FadeInView>

        {/* Unpaid Action Alert */}
        {pendingPayOrders.length > 0 ? (
          <Card
            flat
            style={{
              marginTop: 12,
              borderColor: isDark ? '#B45309' : '#FCD34D',
              backgroundColor: isDark ? '#2B1F0A' : '#FFFBEB',
            }}
          >
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13.5 }}>
                  {pendingPayOrders.length} Order Awaiting Payment
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>
                  {pendingPayOrders[0].orderNumber} · {pendingPayOrders[0].pricing?.currencySymbol}{pendingPayOrders[0].pricing?.grandTotal}
                </Text>
              </View>
              <Button
                title="Pay Now"
                small
                variant="accent"
                onPress={() => navigation.navigate('Payments', { orderId: pendingPayOrders[0].id })}
              />
            </View>
          </Card>
        ) : null}

        {/* Premium Quick Services Strip */}
        <SectionTitle title="Services & Actions" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {[
            { icon: 'archive-outline', label: 'Pack Parcel', tint: colors.accent, onPress: () => navigation.navigate('BookTab') },
            { icon: 'card-outline', label: 'Payments', tint: colors.success, onPress: () => navigation.navigate('Payments') },
            { icon: 'sparkles-outline', label: 'AI Bot', tint: colors.info, onPress: () => navigation.navigate('AiTab') },
            { icon: 'shield-checkmark-outline', label: 'KYC', tint: colors.warning, onPress: () => navigation.navigate('Kyc') },
            { icon: 'headset-outline', label: 'Support', tint: colors.error, onPress: () => navigation.navigate('Support') },
            { icon: 'help-circle-outline', label: 'FAQs', tint: colors.primary, onPress: () => navigation.navigate('Faq') },
          ].map((s) => (
            <TouchableOpacity
              key={s.label}
              onPress={s.onPress}
              style={[styles.serviceTile, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={[styles.serviceIcon, { backgroundColor: `${s.tint}1A` }]}>
                <Ionicons name={s.icon as any} size={21} color={s.tint} />
              </View>
              <Text style={{ color: colors.text, fontSize: 11.5, fontWeight: '700', marginTop: 8 }}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Active Shipment Highlight */}
        {activeShipment ? (
          <>
            <SectionTitle title="Active Shipment" action="Details" onAction={() => navigation.navigate('OrderDetail', { id: activeShipment.id })} />
            <Card>
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <LivePulseDot color={colors.accent} size={7} />
                  <Text style={{ color: colors.text, fontWeight: '900', fontSize: 15 }}>{activeShipment.orderNumber}</Text>
                </View>
                <StatusChip label={activeShipment.status} />
              </View>
              <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
                {activeShipment.originAddress} → {activeShipment.destAddress}
              </Text>
              <View style={{ marginTop: 12 }}>
                <AnimatedProgressBar
                  progress={activeShipment.status === 'DELIVERED' ? 1 : activeShipment.status === 'IN_TRANSIT' ? 0.68 : 0.35}
                  color={colors.accent}
                  height={7}
                />
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <Button
                  title="Track Timeline"
                  small
                  variant="outline"
                  icon="navigate-outline"
                  onPress={() => navigation.navigate('OrderDetail', { id: activeShipment.id })}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Reorder"
                  small
                  variant="soft"
                  icon="repeat-outline"
                  loading={reorderOrder.isPending}
                  onPress={() =>
                    reorderOrder.mutate(activeShipment.id, {
                      onSuccess: (created) => navigation.navigate('Payments', { orderId: created.id }),
                    })
                  }
                  style={{ flex: 1 }}
                />
              </View>
            </Card>
          </>
        ) : null}

        {/* Recent Orders */}
        <SectionTitle title="Recent Orders" action="See All" onAction={() => navigation.navigate('OrdersTab')} />
        {ordersQ.isLoading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : ordersQ.isError ? (
          <Card flat style={{ alignItems: 'center', paddingVertical: 20 }}>
            <Ionicons name="cloud-offline-outline" size={26} color={colors.error} />
            <Text style={{ color: colors.text, fontWeight: '700', marginTop: 6 }}>Unable to load orders</Text>
            <Button title="Retry" small variant="outline" onPress={() => { void ordersQ.refetch(); }} style={{ marginTop: 10 }} />
          </Card>
        ) : orders.length === 0 ? (
          <Card flat style={{ alignItems: 'center', paddingVertical: 22 }}>
            <Ionicons name="cube-outline" size={28} color={colors.textSecondary} />
            <Text style={{ color: colors.text, fontWeight: '700', marginTop: 6 }}>No shipments yet</Text>
            <Button title="Book First Parcel" small variant="accent" onPress={() => navigation.navigate('BookTab')} style={{ marginTop: 10 }} />
          </Card>
        ) : (
          orders.slice(0, 3).map((o: any, idx: number) => (
            <StaggerItem key={o.id} index={idx}>
              <AnimatedPressable onPress={() => navigation.navigate('OrderDetail', { id: o.id })}>
                <Card style={{ marginBottom: 10 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>{o.orderNumber}</Text>
                    <StatusChip label={o.status} />
                  </View>
                  <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
                    {o.originAddress} → {o.destAddress}
                  </Text>
                  <View style={[styles.rowBetween, { marginTop: 8 }]}>
                    <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>{o.packagingName}</Text>
                    <Text style={{ color: colors.text, fontWeight: '900', fontSize: 14 }}>
                      {o.pricing?.currencySymbol}{o.pricing?.grandTotal?.toLocaleString()}
                    </Text>
                  </View>
                </Card>
              </AnimatedPressable>
            </StaggerItem>
          ))
        )}

        {/* Regional Rate Pill Footer */}
        {activePolicy ? (
          <Card style={{ marginTop: 6, backgroundColor: colors.surfaceAlt }}>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12.5 }}>
              Active Policy: {activePolicy.stateName}, {activePolicy.countryName}
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 11.5, marginTop: 2 }}>
              {activePolicy.taxRegime} {activePolicy.taxRatePct}% · {activePolicy.currencySymbol}{activePolicy.baseRatePerKg}/kg · {activePolicy.refundWindowDays}-day refund window
            </Text>
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  eyebrow: { color: '#93C5FD', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', marginTop: 3, marginBottom: 12 },
  trackRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  trackBtn: { width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  heroActionRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  serviceTile: { width: 88, alignItems: 'center', paddingVertical: 13, borderRadius: 15, borderWidth: 1 },
  serviceIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  progressTrack: { height: 6, borderRadius: 99, marginTop: 12, overflow: 'hidden' },
});
