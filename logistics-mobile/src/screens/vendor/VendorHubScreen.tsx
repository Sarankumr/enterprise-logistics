import React, { useEffect, useState, useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { useAuth } from '../../context/AuthContext';
import { vendorService } from '../../services/vendor.service';
import { VendorProfile } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { Card, KpiCard, PrimaryButton, ProgressBar, SectionHeader, StatusBadge, getStatusTone } from '../../components/ui';

export const VendorHubScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { brand, colors } = useBrand();
  const { user, isAdmin } = useAuth();
  const [vendor, setVendor] = useState<VendorProfile | null>(null);
  const [stats, setStats] = useState({ assignedLoads: 6, activeFleet: 14, onTimeRate: '99.4%', pendingPayoutBalance: 16800 });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [v, ws] = await Promise.all([
      vendorService.getVendorById(user?.vendorId || 'vnd-demo-1'),
      vendorService.getWorkspace(),
    ]);
    setVendor(v);
    if (ws?.stats) setStats(ws.stats);
  }, [user?.vendorId]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const completionScore = (() => {
    if (!vendor) return 0.25;
    let pts = 0;
    if (vendor.companyName && vendor.businessRegistrationNumber) pts += 0.25;
    if (vendor.taxIdentificationNumber) pts += 0.25;
    if (vendor.bankName && vendor.bankAccountNumber) pts += 0.25;
    if (vendor.billingAddress && vendor.city) pts += 0.25;
    return pts;
  })();

  const statusLabel = vendor?.status || 'PENDING_ONBOARDING';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader
        title="Vendor Hub"
        subtitle={`${brand.shortName} · Carrier & Partner Flow`}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
          <View style={styles.bannerTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerEyebrow}>CARRIER ACCOUNT STATUS</Text>
              <Text style={styles.bannerCompany}>{vendor?.companyName || 'Vendor Partner'}</Text>
              <Text style={styles.bannerSub}>
                {vendor?.subscription?.plan?.name || 'Starter Trial'} · {vendor?.subscription?.billingCycle || 'MONTHLY'}
              </Text>
            </View>
            <StatusBadge label={statusLabel} tone={statusLabel === 'APPROVED' ? 'success' : 'warning'} />
          </View>

          <View style={{ marginTop: 14 }}>
            <View style={styles.progressRow}>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600' }}>
                Onboarding Profile Completeness
              </Text>
              <Text style={{ color: colors.accent, fontSize: 12, fontWeight: '800' }}>
                {Math.round(completionScore * 100)}%
              </Text>
            </View>
            <View style={{ marginTop: 6 }}>
              <ProgressBar progress={completionScore} color={colors.accent} />
            </View>
          </View>

          <View style={styles.bannerActions}>
            <PrimaryButton
              title="Onboarding Wizard"
              variant="accent"
              small
              icon="shield-checkmark-outline"
              onPress={() => navigation.navigate('VendorOnboarding', { vendorId: vendor?.id })}
              style={{ flex: 1 }}
            />
            {isAdmin ? (
              <PrimaryButton
                title="Review Queue"
                variant="outline"
                small
                icon="people-outline"
                onPress={() => navigation.navigate('VendorApprovals')}
                style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.25)' }}
              />
            ) : null}
          </View>
        </Card>

        <SectionHeader title="Carrier KPIs" />
        <View style={styles.kpiGrid}>
          <KpiCard label="Assigned Loads" value={stats.assignedLoads} icon="cube-outline" tint={colors.info} />
          <KpiCard label="Active Fleet" value={stats.activeFleet} icon="bus-outline" tint={colors.primary} />
          <KpiCard label="On-Time SLA" value={stats.onTimeRate} icon="time-outline" tint={colors.success} />
          <KpiCard
            label="Pending Payout"
            value={`${brand.currency === 'EUR' ? '€' : '$'}${stats.pendingPayoutBalance.toLocaleString()}`}
            icon="wallet-outline"
            tint={colors.warning}
          />
        </View>

        <SectionHeader title="Vendor Workflows" />
        <View style={{ gap: 10 }}>
          <WorkflowRow
            icon="document-text-outline"
            title="Onboarding & KYC Verification"
            subtitle="Company profile, tax/GST, banking & compliance docs"
            badge={statusLabel}
            tone={getStatusTone(statusLabel)}
            onPress={() => navigation.navigate('VendorOnboarding', { vendorId: vendor?.id })}
          />
          <WorkflowRow
            icon="navigate-outline"
            title="Dispatches & Fleet Telematics"
            subtitle="Accept loads, update transit status & monitor GPS/reefer"
            badge={`${stats.assignedLoads} loads`}
            tone="info"
            onPress={() => navigation.navigate('VendorDispatches')}
          />
          {brand.features.subscriptions ? (
            <WorkflowRow
              icon="card-outline"
              title="Subscription Plan & Payouts"
              subtitle="Upgrade tier, view usage limits, invoices & settlements"
              badge={vendor?.subscription?.plan?.tier || 'FREE'}
              tone="success"
              onPress={() => navigation.navigate('VendorSubscription')}
            />
          ) : null}
          <WorkflowRow
            icon="folder-open-outline"
            title="Compliance Document Vault"
            subtitle="Upload Business Reg, Tax Certificate, POD & Waybills"
            badge={`${vendor?._count?.documents || 0} docs`}
            tone="neutral"
            onPress={() => navigation.navigate('Documents')}
          />
          {isAdmin && brand.features.adminReview ? (
            <WorkflowRow
              icon="checkmark-done-circle-outline"
              title="Admin Vendor Approvals"
              subtitle="Review pending carrier dossiers, approve or reject"
              badge="ADMIN"
              tone="warning"
              onPress={() => navigation.navigate('VendorApprovals')}
            />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const WorkflowRow: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  badge: string;
  tone: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  onPress: () => void;
}> = ({ icon, title, subtitle, badge, tone, onPress }) => {
  const { colors } = useBrand();
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
      <Card style={styles.workflowCard}>
        <View style={[styles.wfIcon, { backgroundColor: `${colors.primary}14` }]}>
          <Ionicons name={icon} size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{title}</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>{subtitle}</Text>
          <View style={{ marginTop: 6 }}>
            <StatusBadge label={badge} tone={tone} />
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  bannerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  bannerEyebrow: { color: 'rgba(255,255,255,0.65)', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  bannerCompany: { color: '#FFFFFF', fontSize: 19, fontWeight: '900', marginTop: 2 },
  bannerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between' },
  bannerActions: { flexDirection: 'row', gap: 8, marginTop: 14 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  workflowCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wfIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
