import React, { useEffect, useState, useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { useAuth } from '../../context/AuthContext';
import { logisticsService } from '../../services/logistics.service';
import { ROLE_META, Shipment } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { Card, KpiCard, PrimaryButton, SectionHeader, StatusBadge, getStatusTone } from '../../components/ui';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { brand, colors } = useBrand();
  const { user, primaryRole, isAdmin, isVendor } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [m, list] = await Promise.all([
      logisticsService.getDashboardMetrics(),
      logisticsService.listShipments(),
    ]);
    setMetrics(m);
    setShipments(list.slice(0, 3));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const currencySymbol = brand.currency === 'EUR' ? '€' : '$';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader
        title={brand.appName}
        subtitle={`Hi ${user?.firstName || 'User'} · ${ROLE_META[primaryRole].shortLabel}`}
      />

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
        <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
          <Text style={styles.bannerTag}>{brand.companyName.toUpperCase()}</Text>
          <Text style={styles.bannerTitle}>{ROLE_META[primaryRole].label}</Text>
          <Text style={styles.bannerDesc}>{brand.tagline}</Text>
          <View style={styles.bannerBtns}>
            {brand.features.multiModalBooking ? (
              <PrimaryButton
                title="Book Shipment"
                variant="accent"
                small
                icon="add-circle-outline"
                onPress={() => navigation.navigate('CreateShipment')}
                style={{ flex: 1 }}
              />
            ) : null}
            {brand.features.vendorPortal ? (
              <PrimaryButton
                title={isVendor ? 'Vendor Hub' : isAdmin ? 'Review Vendors' : 'Vendor Flow'}
                variant="outline"
                small
                icon="business-outline"
                onPress={() =>
                  isAdmin
                    ? navigation.navigate('VendorApprovals')
                    : navigation.navigate('VendorTab')
                }
                style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.28)' }}
              />
            ) : null}
          </View>
        </Card>

        <SectionHeader title="Platform Overview" />
        <View style={styles.kpiGrid}>
          <KpiCard
            label="Active Shipments"
            value={metrics?.shipments?.active ?? 48}
            icon="cube-outline"
            tint={colors.info}
            subtitle={`${metrics?.shipments?.total ?? 312} total`}
          />
          <KpiCard
            label="Delivered"
            value={metrics?.shipments?.delivered ?? 256}
            icon="checkmark-done-outline"
            tint={colors.success}
          />
          <KpiCard
            label="Verified Vendors"
            value={metrics?.overview?.totalVendors ?? 24}
            icon="shield-checkmark-outline"
            tint={colors.primary}
          />
          <KpiCard
            label="Collected Revenue"
            value={`${currencySymbol}${Math.round((metrics?.finance?.collectedRevenue ?? 318400) / 1000)}k`}
            icon="cash-outline"
            tint={colors.warning}
          />
        </View>

        <SectionHeader title="Quick Actions" />
        <View style={styles.quickRow}>
          <QuickTile icon="search-outline" label="Track" onPress={() => navigation.navigate('ShipmentsTab')} />
          <QuickTile icon="document-text-outline" label="Docs" onPress={() => navigation.navigate('Documents')} />
          <QuickTile icon="layers-outline" label="Ops" onPress={() => navigation.navigate('OpsTab')} />
          <QuickTile icon="color-palette-outline" label="Brand" onPress={() => navigation.navigate('SettingsTab')} />
        </View>

        <SectionHeader
          title="Recent Shipments"
          actionLabel="View All"
          onAction={() => navigation.navigate('ShipmentsTab')}
        />
        <View style={{ gap: 10 }}>
          {shipments.map((s) => (
            <TouchableOpacity
              key={s.id}
              activeOpacity={0.82}
              onPress={() => navigation.navigate('ShipmentDetail', { shipment: s })}
            >
              <Card>
                <View style={styles.rowBetween}>
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>{s.trackingNumber}</Text>
                  <StatusBadge label={s.status} tone={getStatusTone(s.status)} />
                </View>
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
                  {s.originAddress} → {s.destinationAddress}
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 4 }}>
                  {s.shippingMethod.replace(/_/g, ' ')} {s.weight ? `· ${s.weight} kg` : ''}
                </Text>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const QuickTile: React.FC<{ icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }> = ({
  icon,
  label,
  onPress,
}) => {
  const { colors } = useBrand();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.quickTile, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <View style={[styles.quickIcon, { backgroundColor: `${colors.primary}12` }]}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 6 }}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  bannerTag: { color: 'rgba(255,255,255,0.65)', fontSize: 10, fontWeight: '800', letterSpacing: 0.9 },
  bannerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginTop: 4 },
  bannerDesc: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 3 },
  bannerBtns: { flexDirection: 'row', gap: 8, marginTop: 14 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickTile: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 14, borderWidth: 1 },
  quickIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
