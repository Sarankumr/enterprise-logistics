import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useOrders, useRegionalPolicies, useVendorFinancials, useVendorOffers } from '../hooks/useActions';
import { AppHeader, Button, Card, SectionTitle, StatusChip } from '../components/ui';
import {
  AnimatedCounter,
  AnimatedPressable,
  FadeInView,
  LivePulseDot,
  SkeletonCard,
  StaggerItem,
} from '../components/Animations';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, user, countryCode, stateCode } = useApp();
  const finQ = useVendorFinancials('30D');
  const ordersQ = useOrders('ALL', '');
  const policyQ = useRegionalPolicies(countryCode, stateCode);
  const offersQ = useVendorOffers();

  const fin = finQ.data;
  const sum = fin?.summary;
  const sym = fin?.currencySymbol || '₹';
  const activePolicy = policyQ.data?.[0];
  const orders = ordersQ.data || [];
  const offers = offersQ.data || [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title={`Hello, ${user?.firstName || 'Carrier'}`}
        subtitle={`${user?.companyName || 'Vendor Command Center'} · ${stateCode}, ${countryCode}`}
        rightIcon="shield-checkmark-outline"
        onRightPress={() => navigation.navigate('Permissions')}
      />

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 100 + insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={ordersQ.isRefetching || finQ.isRefetching}
            onRefresh={() => {
              void ordersQ.refetch();
              void finQ.refetch();
            }}
          />
        }
      >
        {/* Executive Earnings Snapshot */}
        <FadeInView>
          <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary, padding: 20 }}>
            <View style={styles.rowBetween}>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <LivePulseDot color={colors.accent} size={6} />
                  <Text style={styles.eyebrow}>30-DAY NET EARNINGS</Text>
                </View>
                {sum ? (
                  <AnimatedCounter
                    value={sum.netEarnings}
                    prefix={sym}
                    decimals={2}
                    style={styles.bigAmount}
                  />
                ) : (
                  <Text style={styles.bigAmount}>—</Text>
                )}
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('AnalyticsTab')}
                style={[styles.pillBtn, { backgroundColor: colors.accent }]}
              >
                <Text style={{ color: '#FFF', fontSize: 11.5, fontWeight: '800' }}>Analytics →</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.miniRow}>
              <View style={styles.miniBox}>
                <Text style={styles.miniLbl}>Available</Text>
                <Text style={styles.miniVal}>{sum ? `${sym}${sum.availableBalance.toLocaleString()}` : '—'}</Text>
              </View>
              <View style={styles.miniBox}>
                <Text style={styles.miniLbl}>Gross</Text>
                <Text style={styles.miniVal}>{sum ? `${sym}${sum.grossRevenue.toLocaleString()}` : '—'}</Text>
              </View>
              <View style={styles.miniBox}>
                <Text style={styles.miniLbl}>GST/Tax</Text>
                <Text style={styles.miniVal}>{sum ? `${sym}${sum.taxCollected.toLocaleString()}` : '—'}</Text>
              </View>
            </View>

            <Text style={styles.policyNote}>
              {activePolicy
                ? `${activePolicy.taxRegime} ${activePolicy.taxRatePct}% · SLA ${activePolicy.slaHours}h · Commission ${fin?.commissionRatePct || 8}%`
                : 'Synced with regional policy & GST engine'}
            </Text>
          </Card>
        </FadeInView>

        {/* Partner Offers & Promotions Carousel */}
        {offers.length > 0 ? (
          <>
            <SectionTitle title="Offers & Incentives" subtitle="Exclusive carrier bonuses & fee waivers" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {offers.map((off: any) => (
                <TouchableOpacity
                  key={off.id}
                  activeOpacity={0.88}
                  onPress={() => navigation.navigate(off.target)}
                  style={[styles.offerCard, { backgroundColor: off.bg || '#0F172A' }]}
                >
                  <View style={styles.rowBetween}>
                    <View style={[styles.offerBadge, { backgroundColor: `${off.accent || '#10B981'}28` }]}>
                      <Text style={{ color: off.accent || '#10B981', fontSize: 9.5, fontWeight: '900', letterSpacing: 0.7 }}>
                        {off.badge}
                      </Text>
                    </View>
                    <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, fontWeight: '700' }}>
                      Code: {off.code}
                    </Text>
                  </View>
                  <Text style={styles.offerTitle}>{off.title}</Text>
                  <Text style={styles.offerSub}>{off.subtitle}</Text>
                  <View style={[styles.rowBetween, { marginTop: 12 }]}>
                    <Text style={{ color: 'rgba(255,255,255,0.58)', fontSize: 10.5 }}>
                      Valid till {off.validUntil}
                    </Text>
                    <View style={[styles.offerCta, { backgroundColor: off.accent || '#10B981' }]}>
                      <Text style={{ color: '#0F172A', fontSize: 11, fontWeight: '900' }}>{off.cta} →</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        ) : null}

        {/* Horizontal Action Strip */}
        <SectionTitle title="Quick Operations" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {[
            { icon: 'pricetag-outline', label: 'HSN & Tax', color: colors.info, onPress: () => navigation.navigate('HsnTax') },
            { icon: 'analytics-outline', label: 'Earnings', color: colors.accent, onPress: () => navigation.navigate('AnalyticsTab') },
            { icon: 'cube-outline', label: 'Dispatches', color: colors.primary, onPress: () => navigation.navigate('OrdersTab') },
            { icon: 'shield-checkmark-outline', label: 'KYC Docs', color: colors.warning, onPress: () => navigation.navigate('Kyc') },
            { icon: 'lock-open-outline', label: 'Permissions', color: colors.success, onPress: () => navigation.navigate('Permissions') },
            { icon: 'sparkles-outline', label: 'AI Bot', color: colors.error, onPress: () => navigation.navigate('AiBot') },
          ].map((a) => (
            <TouchableOpacity
              key={a.label}
              onPress={a.onPress}
              style={[styles.actionTile, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={[styles.actionIcon, { backgroundColor: `${a.color}1A` }]}>
                <Ionicons name={a.icon as any} size={20} color={a.color} />
              </View>
              <Text style={{ color: colors.text, fontSize: 11.5, fontWeight: '700', marginTop: 8 }}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Performance Metrics */}
        <SectionTitle title="Carrier Performance" action="Full Report" onAction={() => navigation.navigate('AnalyticsTab')} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Card style={{ flex: 1 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 11.5, fontWeight: '600' }}>On-Time SLA</Text>
            <Text style={{ color: colors.accent, fontSize: 22, fontWeight: '900', marginTop: 4 }}>
              {sum ? `${sum.onTimeSlaRate}%` : '—'}
            </Text>
          </Card>
          <Card style={{ flex: 1 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 11.5, fontWeight: '600' }}>Avg Order Value</Text>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 4 }}>
              {sum ? `${sym}${sum.avgOrderValue.toLocaleString()}` : '—'}
            </Text>
          </Card>
        </View>

        {/* Active Dispatch Queue */}
        <SectionTitle title="Active Dispatch Queue" action="View All" onAction={() => navigation.navigate('OrdersTab')} />
        {ordersQ.isLoading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          orders.slice(0, 3).map((o: any, idx: number) => (
            <StaggerItem key={o.id} index={idx}>
              <AnimatedPressable onPress={() => navigation.navigate('OrderDetail', { id: o.id })}>
                <Card style={{ marginBottom: 10 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14.5 }}>{o.orderNumber}</Text>
                    <StatusChip label={o.status} />
                  </View>
                  <View style={[styles.routeBox, { backgroundColor: colors.surfaceAlt }]}>
                    <Ionicons name="navigate-outline" size={14} color={colors.accent} />
                    <Text numberOfLines={1} style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', flex: 1 }}>
                      {o.originAddress} → {o.destAddress}
                    </Text>
                  </View>
                  <View style={[styles.rowBetween, { marginTop: 8 }]}>
                    <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>
                      {o.packagingName} · {o.weightKg} kg
                    </Text>
                    <Text style={{ color: colors.text, fontWeight: '900', fontSize: 14 }}>
                      {o.pricing?.currencySymbol}{o.pricing?.grandTotal?.toLocaleString()}
                    </Text>
                  </View>
                </Card>
              </AnimatedPressable>
            </StaggerItem>
          ))
        )}

        <Button
          title="Open Account, Settings & Permissions"
          variant="outline"
          icon="settings-outline"
          onPress={() => navigation.navigate('AccountTab')}
          style={{ marginTop: 6 }}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  eyebrow: { color: 'rgba(255,255,255,0.62)', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  bigAmount: { color: '#FFFFFF', fontSize: 30, fontWeight: '900', marginTop: 4, letterSpacing: -0.5 },
  pillBtn: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999 },
  miniRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  miniBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 11, padding: 10 },
  miniLbl: { color: 'rgba(255,255,255,0.6)', fontSize: 10.5, fontWeight: '600' },
  miniVal: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', marginTop: 2 },
  policyNote: { color: 'rgba(255,255,255,0.68)', fontSize: 11, marginTop: 12 },
  offerCard: { width: 292, borderRadius: 18, padding: 16 },
  offerBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  offerTitle: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '900', marginTop: 10, lineHeight: 20 },
  offerSub: { color: 'rgba(255,255,255,0.78)', fontSize: 11.5, marginTop: 5, lineHeight: 16 },
  offerCta: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  actionTile: { width: 88, alignItems: 'center', paddingVertical: 13, borderRadius: 15, borderWidth: 1 },
  actionIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  routeBox: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 9, borderRadius: 10, marginTop: 9 },
});
