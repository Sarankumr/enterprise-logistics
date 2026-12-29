import React, { useState } from 'react';
import { Alert, Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useRequestPayout, useVendorFinancials } from '../hooks/useActions';
import { AppHeader, Button, Card, Input, SectionTitle, StatusChip } from '../components/ui';
import { AnimatedCounter, AnimatedProgressBar, FadeInView, SkeletonCard } from '../components/Animations';

const PERIODS = ['7D', '30D', '90D', 'ALL'] as const;

export const VendorAnalyticsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useApp();
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('30D');
  const finQ = useVendorFinancials(period);
  const requestPayout = useRequestPayout();

  const [payoutModal, setPayoutModal] = useState(false);
  const [payoutAmt, setPayoutAmt] = useState('');
  const [bankAcct, setBankAcct] = useState('HDFC Corporate •••• 4829');

  const d = finQ.data;
  const sym = d?.currencySymbol || '₹';
  const sum = d?.summary;
  const tax = d?.taxBreakdown;
  const trend: any[] = d?.monthlyTrend || [];
  const maxGross = Math.max(1, ...trend.map((t) => Number(t.gross) || 0));

  const openPayout = () => {
    setPayoutAmt(String(Math.round(sum?.availableBalance || 0)));
    setPayoutModal(true);
  };

  const submitPayout = () => {
    const amt = Number(payoutAmt);
    if (!amt || amt <= 0) {
      Alert.alert('Invalid Amount', 'Enter a payout amount greater than 0.');
      return;
    }
    requestPayout.mutate(
      { amount: amt, bankAccount: bankAcct },
      {
        onSuccess: (res) => {
          setPayoutModal(false);
          Alert.alert('Payout Queued', `Ref ${res.reference} · ${sym}${res.amount.toLocaleString()} will settle in ${res.eta}.`);
        },
        onError: (e: any) => Alert.alert('Failed', e?.message || 'Unable to request payout.'),
      }
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Monetary Analytics" subtitle="Earnings, GST, TDS & Settlement Ledger" />

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 100 + insets.bottom }}
        refreshControl={<RefreshControl refreshing={finQ.isRefetching} onRefresh={() => { void finQ.refetch(); }} />}
      >
        {/* Period Filter */}
        <View style={[styles.periodBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {PERIODS.map((p) => {
            const active = period === p;
            return (
              <TouchableOpacity
                key={p}
                onPress={() => setPeriod(p)}
                style={[styles.periodBtn, { backgroundColor: active ? colors.primary : 'transparent' }]}
              >
                <Text style={{ color: active ? '#FFF' : colors.textSecondary, fontWeight: '800', fontSize: 12 }}>
                  {p}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {finQ.isLoading || !sum ? (
          <View style={{ marginTop: 14 }}>
            <SkeletonCard height={160} />
            <SkeletonCard height={120} />
            <SkeletonCard height={180} />
          </View>
        ) : (
          <FadeInView>
            {/* Wallet & Net Payout Hero */}
            <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary, marginTop: 14, padding: 20 }}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.eyebrow}>AVAILABLE PAYOUT BALANCE</Text>
                  <AnimatedCounter
                    value={sum.availableBalance}
                    prefix={sym}
                    decimals={2}
                    style={styles.heroAmount}
                  />
                </View>
                <View style={styles.slaPill}>
                  <Ionicons name="trending-up" size={14} color={colors.accent} />
                  <Text style={{ color: colors.accent, fontWeight: '800', fontSize: 11.5 }}>
                    {sum.onTimeSlaRate}% SLA
                  </Text>
                </View>
              </View>

              <View style={styles.heroStatsRow}>
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatLabel}>Pending</Text>
                  <Text style={styles.heroStatVal}>{sym}{sum.pendingSettlement.toLocaleString()}</Text>
                </View>
                <View style={styles.heroDivider} />
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatLabel}>Settled</Text>
                  <Text style={styles.heroStatVal}>{sym}{sum.settledTotal.toLocaleString()}</Text>
                </View>
                <View style={styles.heroDivider} />
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatLabel}>Net Earned</Text>
                  <Text style={[styles.heroStatVal, { color: colors.accent }]}>{sym}{sum.netEarnings.toLocaleString()}</Text>
                </View>
              </View>

              <Button
                title="Request Bank Settlement"
                variant="accent"
                icon="arrow-up-circle-outline"
                onPress={openPayout}
                style={{ marginTop: 16 }}
              />
            </Card>

            {/* 6 Monetary & Operational KPI Cards */}
            <SectionTitle title="End-to-End Financial Breakdown" subtitle={`Platform fee ${d.commissionRatePct}% · TDS ${d.tdsRatePct}%`} />
            <View style={styles.kpiGrid}>
              <MoneyTile label="Gross Revenue" value={`${sym}${sum.grossRevenue.toLocaleString()}`} icon="cash-outline" color={colors.info} />
              <MoneyTile label="Platform Fee (8%)" value={`-${sym}${sum.platformCommission.toLocaleString()}`} icon="pie-chart-outline" color={colors.warning} />
              <MoneyTile label="GST / Tax Collected" value={`${sym}${sum.taxCollected.toLocaleString()}`} icon="receipt-outline" color={colors.primary} />
              <MoneyTile label="TDS Withheld (1%)" value={`-${sym}${sum.tdsWithheld.toLocaleString()}`} icon="document-outline" color={colors.error} />
              <MoneyTile label="Avg Order Value" value={`${sym}${sum.avgOrderValue.toLocaleString()}`} icon="stats-chart-outline" color={colors.success} />
              <MoneyTile label="Fulfillment Rate" value={`${sum.fulfillmentRate}%`} icon="checkmark-done-outline" color={colors.accent} />
            </View>

            {/* 6-Month Revenue Trend Bar Chart */}
            <SectionTitle title="6-Month Revenue vs Net Trend" subtitle="Gross (Slate) vs Net Earnings (Emerald)" />
            <Card>
              <View style={styles.chartRow}>
                {trend.map((m) => {
                  const grossH = Math.max(12, Math.round((m.gross / maxGross) * 110));
                  const netH = Math.max(8, Math.round((m.net / maxGross) * 110));
                  return (
                    <View key={m.label} style={styles.barCol}>
                      <View style={styles.barPair}>
                        <View style={[styles.bar, { height: grossH, backgroundColor: `${colors.primary}38` }]} />
                        <View style={[styles.bar, { height: netH, backgroundColor: colors.accent }]} />
                      </View>
                      <Text style={{ color: colors.textSecondary, fontSize: 10.5, fontWeight: '700', marginTop: 6 }}>
                        {m.label}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </Card>

            {/* GST / Tax Compliance Split */}
            <SectionTitle title="Tax & GST Split" subtitle="Auto-calculated per origin/destination state" />
            <Card>
              <LedgerLine label="CGST (Intra-State Central)" value={`${sym}${tax.cgst.toLocaleString()}`} />
              <LedgerLine label="SGST (Intra-State State)" value={`${sym}${tax.sgst.toLocaleString()}`} />
              <LedgerLine label="IGST (Inter-State Integrated)" value={`${sym}${tax.igst.toLocaleString()}`} />
              <LedgerLine label="VAT / Sales Tax (Intl)" value={`${sym}${tax.otherTax.toLocaleString()}`} />
              <View style={[styles.totalDivider, { borderTopColor: colors.border }]} />
              <LedgerLine label="Total Tax Collected" value={`${sym}${tax.totalTax.toLocaleString()}`} bold />
            </Card>

            {/* Revenue by Region & Mode */}
            <SectionTitle title="Revenue by Region" />
            <Card>
              {(d.byRegion || []).map((reg: any) => (
                <View key={reg.region} style={[styles.regionRow, { borderBottomColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13.5 }}>
                      {reg.region} · {reg.taxRegime}
                    </Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>
                      {reg.orders} order(s) · Tax: {reg.currencySymbol}{reg.tax.toLocaleString()}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13.5 }}>
                      {reg.currencySymbol}{reg.gross.toLocaleString()}
                    </Text>
                    <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 11.5 }}>
                      Net {reg.currencySymbol}{reg.net.toLocaleString()}
                    </Text>
                  </View>
                </View>
              ))}
            </Card>

            {/* Revenue by Shipping Mode */}
            <SectionTitle title="Revenue by Shipping Mode" />
            <Card>
              {(d.byMode || []).map((m: any) => (
                <View key={m.mode} style={{ marginBottom: 10 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
                      {m.mode.replace(/_/g, ' ')} ({m.orders})
                    </Text>
                    <Text style={{ color: colors.accent, fontSize: 13, fontWeight: '800' }}>
                      {sym}{m.net.toLocaleString()} net
                    </Text>
                  </View>
                  <View style={{ marginTop: 5 }}>
                    <AnimatedProgressBar
                      progress={m.gross / Math.max(1, sum.grossRevenue)}
                      color={colors.accent}
                      height={7}
                    />
                  </View>
                </View>
              ))}
            </Card>

            {/* Settlement & Payout Ledger */}
            <SectionTitle title="Settlement Ledger" subtitle="Bank transfers, commission deductions & UTR refs" />
            {(d.settlements || []).map((s: any) => (
              <Card key={s.id} style={{ marginBottom: 10 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13.5 }}>{s.settlementRef}</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 11.5, marginTop: 2 }}>{s.period}</Text>
                  </View>
                  <StatusChip label={s.status} />
                </View>
                <View style={[styles.settleMeta, { backgroundColor: colors.surfaceAlt }]}>
                  <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>
                    Gross {sym}{s.grossAmount.toLocaleString()} · Fee -{sym}{s.commissionFee} · TDS -{sym}{s.tdsAmount}
                  </Text>
                  <Text style={{ color: colors.text, fontWeight: '900', fontSize: 14, marginTop: 2 }}>
                    Net Payout: {sym}{s.netPaid.toLocaleString()}
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 10.5, marginTop: 2 }}>
                    UTR: {s.utr}
                  </Text>
                </View>
              </Card>
            ))}
          </FadeInView>
        )}
      </ScrollView>

      {/* Payout Request Modal */}
      <Modal visible={payoutModal} transparent animationType="slide" onRequestClose={() => setPayoutModal(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, paddingBottom: Math.max(insets.bottom, 20) }]}>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900', marginBottom: 4 }}>
              Request Bank Payout
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12.5, marginBottom: 14 }}>
              Available: {sym}{(sum?.availableBalance || 0).toLocaleString()} · Settlements process T+1 via NEFT/IMPS.
            </Text>
            <Input label={`Amount (${sym})`} value={payoutAmt} onChangeText={setPayoutAmt} keyboardType="numeric" />
            <Input label="Settlement Bank Account" value={bankAcct} onChangeText={setBankAcct} />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
              <Button title="Cancel" variant="outline" onPress={() => setPayoutModal(false)} style={{ flex: 1 }} />
              <Button title="Confirm Request" variant="accent" loading={requestPayout.isPending} onPress={submitPayout} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const MoneyTile: React.FC<{ label: string; value: string; icon: keyof typeof Ionicons.glyphMap; color: string }> = ({
  label,
  value,
  icon,
  color,
}) => {
  const { colors } = useApp();
  return (
    <Card style={{ width: '48.2%', padding: 13 }}>
      <View style={[styles.tileIcon, { backgroundColor: `${color}18` }]}>
        <Ionicons name={icon} size={17} color={color} />
      </View>
      <Text style={{ color: colors.text, fontSize: 16.5, fontWeight: '900', marginTop: 10 }}>{value}</Text>
      <Text style={{ color: colors.textSecondary, fontSize: 11.5, fontWeight: '600', marginTop: 2 }}>{label}</Text>
    </Card>
  );
};

const LedgerLine: React.FC<{ label: string; value: string; bold?: boolean }> = ({ label, value, bold }) => {
  const { colors } = useApp();
  return (
    <View style={[styles.rowBetween, { paddingVertical: 5 }]}>
      <Text style={{ color: bold ? colors.text : colors.textSecondary, fontSize: 13, fontWeight: bold ? '800' : '500' }}>
        {label}
      </Text>
      <Text style={{ color: bold ? colors.accent : colors.text, fontSize: bold ? 15 : 13, fontWeight: bold ? '900' : '700' }}>
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  periodBar: { flexDirection: 'row', borderRadius: 13, borderWidth: 1, padding: 4 },
  periodBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  eyebrow: { color: 'rgba(255,255,255,0.62)', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroAmount: { color: '#FFFFFF', fontSize: 32, fontWeight: '900', marginTop: 4, letterSpacing: -0.5 },
  slaPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(16,185,129,0.18)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  heroStatsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 18, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 12 },
  heroStat: { flex: 1, alignItems: 'center' },
  heroStatLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 10.5, fontWeight: '600' },
  heroStatVal: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800', marginTop: 2 },
  heroDivider: { width: 1, height: 26, backgroundColor: 'rgba(255,255,255,0.16)' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tileIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', height: 140, paddingTop: 10 },
  barCol: { alignItems: 'center' },
  barPair: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  bar: { width: 11, borderRadius: 5 },
  totalDivider: { borderTopWidth: 1, marginVertical: 6 },
  regionRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 0.5 },
  settleMeta: { borderRadius: 10, padding: 10, marginTop: 10 },
  modalBg: { flex: 1, backgroundColor: 'rgba(2,6,23,0.58)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
});
