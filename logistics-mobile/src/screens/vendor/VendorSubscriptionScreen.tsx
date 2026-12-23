import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { vendorService } from '../../services/vendor.service';
import { BillingCycle, PayoutRecord, SubscriptionPlan, VendorSubscription } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { Card, PrimaryButton, ProgressBar, SectionHeader, StatusBadge, getStatusTone } from '../../components/ui';

export const VendorSubscriptionScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { brand, colors } = useBrand();
  const [cycle, setCycle] = useState<BillingCycle>('YEARLY');
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [current, setCurrent] = useState<VendorSubscription | null>(null);
  const [payouts, setPayouts] = useState<PayoutRecord[]>([]);
  const [changingId, setChangingId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [p, c, ws] = await Promise.all([
        vendorService.getPlans(),
        vendorService.getCurrentSubscription(),
        vendorService.getWorkspace(),
      ]);
      setPlans(p);
      setCurrent(c);
      setPayouts(ws.payouts || []);
      if (c?.billingCycle) setCycle(c.billingCycle);
    })();
  }, []);

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    setChangingId(plan.id);
    try {
      const updated = await vendorService.changePlan(plan.id, cycle);
      setCurrent(updated);
      Alert.alert('Plan Updated', `Active plan is now ${plan.name} (${cycle}). Invoice recorded.`);
    } catch (err: any) {
      Alert.alert('Update Failed', err?.message || 'Unable to change plan.');
    } finally {
      setChangingId(null);
    }
  };

  const currencySymbol = brand.currency === 'EUR' ? '€' : '$';
  const used = current?.shipmentsCountCurrentPeriod || 0;
  const max = current?.plan?.maxShipmentsPerMonth || 25;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader title="Plans & Payouts" subtitle="Subscription & Settlement Center" showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.eyebrow}>ACTIVE SUBSCRIPTION</Text>
              <Text style={styles.planTitle}>{current?.plan?.name || 'Starter Trial'}</Text>
              <Text style={styles.planSub}>{current?.billingCycle || 'MONTHLY'} billing</Text>
            </View>
            <StatusBadge label={current?.status || 'TRIAL'} tone="success" />
          </View>
          <View style={{ marginTop: 14 }}>
            <View style={styles.rowBetween}>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>Monthly Shipments Usage</Text>
              <Text style={{ color: colors.accent, fontSize: 12, fontWeight: '800' }}>
                {used} / {max}
              </Text>
            </View>
            <View style={{ marginTop: 6 }}>
              <ProgressBar progress={used / max} color={colors.accent} />
            </View>
          </View>
        </Card>

        <View style={[styles.cycleSwitch, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {(['MONTHLY', 'YEARLY'] as BillingCycle[]).map((c) => {
            const active = cycle === c;
            return (
              <TouchableOpacity
                key={c}
                onPress={() => setCycle(c)}
                style={[styles.cycleBtn, { backgroundColor: active ? colors.primary : 'transparent' }]}
              >
                <Text style={{ color: active ? '#FFFFFF' : colors.text, fontWeight: '700', fontSize: 13 }}>
                  {c === 'YEARLY' ? 'Yearly (Save 17%)' : 'Monthly'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <SectionHeader title="Subscription Tiers" />
        <View style={{ gap: 12 }}>
          {plans.map((plan) => {
            const isActive = current?.plan?.tier === plan.tier;
            const price = cycle === 'YEARLY' ? plan.yearlyPrice : plan.monthlyPrice;
            return (
              <Card key={plan.id} style={isActive ? { borderColor: colors.accent, borderWidth: 2 } : undefined}>
                <View style={styles.rowBetween}>
                  <View>
                    <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{plan.name}</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>{plan.description}</Text>
                  </View>
                  <StatusBadge label={plan.tier} tone={isActive ? 'success' : 'neutral'} />
                </View>

                <Text style={{ color: colors.primary, fontSize: 24, fontWeight: '900', marginTop: 10 }}>
                  {currencySymbol}{price.toLocaleString()}
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.textSecondary }}>
                    /{cycle === 'YEARLY' ? 'yr' : 'mo'}
                  </Text>
                </Text>

                <View style={{ marginTop: 10, gap: 5 }}>
                  {(plan.features || []).map((feat) => (
                    <View key={feat} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="checkmark-circle" size={15} color={colors.success} />
                      <Text style={{ color: colors.text, fontSize: 12 }}>{feat}</Text>
                    </View>
                  ))}
                </View>

                <PrimaryButton
                  title={isActive ? 'Current Plan' : `Switch to ${plan.name}`}
                  variant={isActive ? 'outline' : 'primary'}
                  disabled={isActive}
                  loading={changingId === plan.id}
                  small
                  onPress={() => handleSelectPlan(plan)}
                  style={{ marginTop: 12 }}
                />
              </Card>
            );
          })}
        </View>

        <SectionHeader title="Payout Settlements" />
        <Card>
          {payouts.map((p, idx) => (
            <View
              key={p.id}
              style={[
                styles.listRow,
                idx < payouts.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.border } : undefined,
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{p.settlementId}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{p.period} · {p.date}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>
                  {currencySymbol}{p.amount.toLocaleString()}
                </Text>
                <StatusBadge label={p.status} tone={getStatusTone(p.status)} />
              </View>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  eyebrow: { color: 'rgba(255,255,255,0.65)', fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  planTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginTop: 2 },
  planSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  cycleSwitch: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, padding: 4, marginTop: 14 },
  cycleBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  listRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
});
