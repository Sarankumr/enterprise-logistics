import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { useAuth } from '../../context/AuthContext';
import { logisticsService } from '../../services/logistics.service';
import { ROLE_META, UserRoleType } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { Card, PrimaryButton, SectionHeader, StatusBadge, getStatusTone } from '../../components/ui';

export const OperationsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors } = useBrand();
  const { primaryRole, isAdmin, isDemo, switchDemoRole } = useAuth();
  const [roleData, setRoleData] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const data = await logisticsService.getRoleMetrics(ROLE_META[primaryRole].slug);
      setRoleData(data);
    })();
  }, [primaryRole]);

  const modules = [
    { title: 'Vendor Hub & Onboarding', desc: 'Workflow 1 & 8: KYC, Dispatches, Fleet, Subscriptions', icon: 'business-outline' as const, onPress: () => navigation.navigate('VendorTab'), badge: 'VENDOR' },
    { title: 'Vendor Approvals Queue', desc: 'Admin review: Approve / Reject / Suspend carriers', icon: 'checkmark-done-outline' as const, onPress: () => navigation.navigate('VendorApprovals'), badge: isAdmin ? 'ACTIVE' : 'ADMIN' },
    { title: 'Document Vault', desc: 'Upload & review Bills of Lading, Tax Certs & PODs', icon: 'folder-open-outline' as const, onPress: () => navigation.navigate('Documents'), badge: 'DOCS' },
    { title: 'Multi-Modal Booking', desc: 'Create Ocean FCL/LCL, Air Cargo or Parcel shipments', icon: 'add-circle-outline' as const, onPress: () => navigation.navigate('CreateShipment'), badge: 'BOOK' },
  ];

  const items: any[] =
    roleData?.orders ||
    roleData?.grnQueue ||
    roleData?.pendingApprovals ||
    roleData?.invoices ||
    roleData?.declarations ||
    roleData?.dispatchQueue ||
    roleData?.dispatches ||
    [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader
        title="Operations Workspace"
        subtitle={roleData?.roleTitle || ROLE_META[primaryRole].label}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <SectionHeader title="All-Role Operational Modules" />
        <View style={{ gap: 10 }}>
          {modules.map((m) => (
            <TouchableOpacity key={m.title} activeOpacity={0.82} onPress={m.onPress}>
              <Card style={styles.moduleRow}>
                <View style={[styles.iconBox, { backgroundColor: `${colors.primary}14` }]}>
                  <Ionicons name={m.icon} size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>{m.title}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>{m.desc}</Text>
                </View>
                <StatusBadge label={m.badge} tone={m.badge === 'VENDOR' ? 'success' : 'info'} />
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        {isDemo ? (
          <>
            <SectionHeader title="Switch Active Role (Demo)" />
            <Card>
              <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 10 }}>
                Test any of the 10 platform RBAC roles live in this single app:
              </Text>
              <View style={styles.roleWrap}>
                {(Object.keys(ROLE_META) as UserRoleType[]).map((r) => {
                  const active = r === primaryRole;
                  return (
                    <PrimaryButton
                      key={r}
                      title={ROLE_META[r].shortLabel}
                      small
                      variant={active ? 'accent' : 'outline'}
                      onPress={() => switchDemoRole(r)}
                    />
                  );
                })}
              </View>
            </Card>
          </>
        ) : null}

        {items.length > 0 ? (
          <>
            <SectionHeader title={`Live ${ROLE_META[primaryRole].shortLabel} Queue`} />
            <View style={{ gap: 10 }}>
              {items.slice(0, 5).map((item, idx) => (
                <Card key={item.id || idx}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14, flex: 1 }}>
                      {item.poNumber || item.inwardNoticeNumber || item.invoiceNumber || item.declarationNumber || item.trackingNumber || item.loadNumber}
                    </Text>
                    <StatusBadge label={item.status || item.qualityStatus || 'OPEN'} tone={getStatusTone(item.status || item.qualityStatus)} />
                  </View>
                  <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
                    {item.itemDescription || item.supplier || item.supplierName || item.customerName || item.hsCode || `${item.origin || ''} → ${item.destination || ''}`}
                  </Text>
                </Card>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  moduleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  roleWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
