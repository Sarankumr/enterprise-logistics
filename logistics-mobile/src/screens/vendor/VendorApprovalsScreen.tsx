import React, { useEffect, useState, useCallback } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBrand } from '../../whitelabel/BrandContext';
import { vendorService } from '../../services/vendor.service';
import { VendorProfile, VendorStatus } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { AppInput, Card, PrimaryButton, StatusBadge, getStatusTone } from '../../components/ui';

export const VendorApprovalsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors } = useBrand();
  const [vendors, setVendors] = useState<VendorProfile[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const list = await vendorService.listVendors();
    setVendors(list);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleReview = async (id: string, status: VendorStatus) => {
    try {
      const updated = await vendorService.reviewVendor(id, status, notes[id] || `Reviewed via mobile admin console.`);
      setVendors((prev) => prev.map((v) => (v.id === id ? { ...v, ...updated } : v)));
      Alert.alert('Vendor Updated', `Vendor status set to ${status.replace(/_/g, ' ')}.`);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Review failed');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader
        title="Vendor Approvals"
        subtitle="Admin Compliance Review Queue"
        showBack
        onBack={() => navigation.goBack()}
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
        {vendors.map((v) => (
          <Card key={v.id} style={{ marginBottom: 12 }}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>{v.companyName}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>
                  {v.contactEmail || '—'} · {v.businessRegistrationNumber || 'No BRN'}
                </Text>
              </View>
              <StatusBadge label={v.status} tone={getStatusTone(v.status)} />
            </View>

            <View style={[styles.detailBox, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                Tax ID: <Text style={{ color: colors.text, fontWeight: '600' }}>{v.taxIdentificationNumber || 'Pending'}</Text>
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                Bank: <Text style={{ color: colors.text, fontWeight: '600' }}>{v.bankName || 'Pending'}</Text>
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                Location: <Text style={{ color: colors.text, fontWeight: '600' }}>{v.city || '—'}, {v.countryCode || '—'}</Text>
              </Text>
            </View>

            <AppInput
              label="Verification Notes"
              value={notes[v.id] ?? v.verificationNotes ?? ''}
              onChangeText={(txt) => setNotes((prev) => ({ ...prev, [v.id]: txt }))}
              placeholder="Add compliance approval/rejection remarks..."
              containerStyle={{ marginTop: 10, marginBottom: 10 }}
            />

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <PrimaryButton
                title="Approve"
                small
                variant="accent"
                icon="checkmark-outline"
                onPress={() => handleReview(v.id, 'APPROVED')}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Reject"
                small
                variant="danger"
                icon="close-outline"
                onPress={() => handleReview(v.id, 'REJECTED')}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Suspend"
                small
                variant="outline"
                onPress={() => handleReview(v.id, 'SUSPENDED')}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  detailBox: { borderRadius: 10, padding: 10, marginTop: 10, gap: 4 },
});
