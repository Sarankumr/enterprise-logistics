import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useOrders, usePaymentActions, usePayments } from '../hooks/useActions';
import { AppHeader, Button, Card, SectionTitle, StatusChip } from '../components/ui';

const METHODS = [
  { code: 'UPI', label: 'UPI (GPay / PhonePe)', icon: 'flash-outline' },
  { code: 'CARD', label: 'Credit / Debit Card', icon: 'card-outline' },
  { code: 'NET_BANKING', label: 'Net Banking', icon: 'business-outline' },
  { code: 'WALLET', label: 'Wallet', icon: 'wallet-outline' },
  { code: 'STRIPE', label: 'Stripe Sandbox', icon: 'globe-outline' },
  { code: 'RAZORPAY', label: 'Razorpay Sandbox', icon: 'shield-checkmark-outline' },
];

export const PaymentScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { colors } = useApp();
  const ordersQ = useOrders('ALL', '');
  const paymentsQ = usePayments();
  const { createIntent, confirmPayment } = usePaymentActions();

  const initialOrderId = route?.params?.orderId;
  const pendingOrders = (ordersQ.data || []).filter((o: any) => o.paymentStatus !== 'COMPLETED');
  const targetOrder =
    (ordersQ.data || []).find((o: any) => o.id === initialOrderId) || pendingOrders[0];

  const [method, setMethod] = useState('UPI');
  const [activeIntent, setActiveIntent] = useState<any>(null);

  const handleStart = () => {
    if (!targetOrder) return;
    createIntent.mutate(
      { orderId: targetOrder.id, method },
      {
        onSuccess: (pi) => setActiveIntent(pi),
        onError: (e: any) => Alert.alert('Error', e?.message || 'Could not initiate payment'),
      }
    );
  };

  const handleConfirm = (outcome: 'SUCCESS' | 'FAILED') => {
    if (!activeIntent) return;
    confirmPayment.mutate(
      { paymentId: activeIntent.id, outcome },
      {
        onSuccess: () => {
          Alert.alert(
            outcome === 'SUCCESS' ? 'Payment Successful' : 'Payment Failed',
            outcome === 'SUCCESS'
              ? `Invoice ${activeIntent.invoiceNumber} generated & order confirmed!`
              : 'Transaction declined. Please retry.'
          );
          setActiveIntent(null);
        },
      }
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Payments & Invoices" subtitle="End-to-End Payment Gateway Flow" showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 36 }}>
        {targetOrder ? (
          <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
            <Text style={{ color: colors.accent, fontSize: 10.5, fontWeight: '900' }}>CHECKOUT SUMMARY</Text>
            <Text style={{ color: '#FFF', fontSize: 18, fontWeight: '900', marginTop: 4 }}>{targetOrder.orderNumber}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 }}>
              Incl. {targetOrder.pricing?.taxRegime} {targetOrder.pricing?.currencySymbol}{targetOrder.pricing?.totalTax}
            </Text>
            <Text style={{ color: '#FFF', fontSize: 28, fontWeight: '900', marginTop: 8 }}>
              {targetOrder.pricing?.currencySymbol}{targetOrder.pricing?.grandTotal}
            </Text>
          </Card>
        ) : (
          <Card>
            <Text style={{ color: colors.text, fontWeight: '700' }}>All orders are paid! No pending checkout.</Text>
          </Card>
        )}

        {targetOrder && !activeIntent ? (
          <>
            <SectionTitle title="Select Payment Method" />
            <Card>
              <View style={{ gap: 8 }}>
                {METHODS.map((m) => (
                  <TouchableOpacity
                    key={m.code}
                    onPress={() => setMethod(m.code)}
                    style={[
                      styles.methodRow,
                      {
                        backgroundColor: method === m.code ? `${colors.primary}14` : colors.surfaceAlt,
                        borderColor: method === m.code ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons name={m.icon as any} size={20} color={colors.primary} />
                    <Text style={{ color: colors.text, fontWeight: '700', flex: 1 }}>{m.label}</Text>
                    {method === m.code ? <Ionicons name="checkmark-circle" size={20} color={colors.success} /> : null}
                  </TouchableOpacity>
                ))}
              </View>
              <Button title="Proceed to Gateway" variant="accent" icon="lock-closed-outline" loading={createIntent.isPending} onPress={handleStart} style={{ marginTop: 12 }} />
            </Card>
          </>
        ) : null}

        {activeIntent ? (
          <Card style={{ marginTop: 12, borderColor: colors.warning, borderWidth: 2 }}>
            <Text style={{ color: colors.text, fontWeight: '900', fontSize: 15 }}>
              {activeIntent.gateway}
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
              Intent: {activeIntent.intentId} · Method: {activeIntent.method}
            </Text>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18, marginTop: 8 }}>
              {activeIntent.currencySymbol}{activeIntent.amount}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              <Button title="Confirm Paid" variant="accent" loading={confirmPayment.isPending} onPress={() => handleConfirm('SUCCESS')} style={{ flex: 1 }} />
              <Button title="Simulate Fail" variant="danger" loading={confirmPayment.isPending} onPress={() => handleConfirm('FAILED')} style={{ flex: 1 }} />
            </View>
          </Card>
        ) : null}

        <SectionTitle title="Payment History & Invoices" />
        {(paymentsQ.data || []).map((pay: any) => (
          <Card key={pay.id} style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13.5 }}>{pay.invoiceNumber}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>{pay.orderNumber} · {pay.method}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={{ color: colors.text, fontWeight: '900', fontSize: 14 }}>
                  {pay.currencySymbol}{pay.amount}
                </Text>
                <StatusChip label={pay.status} />
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  methodRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1.5 },
});
