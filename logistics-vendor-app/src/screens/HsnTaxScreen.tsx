import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useDeclareHsn, useEvaluateHsn, useHsnCatalog } from '../hooks/useActions';
import { AppHeader, Button, Card, Input, SectionTitle, StatusChip } from '../components/ui';
import { AnimatedCounter, FadeInView, SkeletonCard } from '../components/Animations';

export const HsnTaxScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, countryCode, stateCode } = useApp();

  const [selectedCountry, setSelectedCountry] = useState(countryCode || 'IN');
  const [selectedState, setSelectedState] = useState(stateCode || 'TN');
  const [selectedProductId, setSelectedProductId] = useState('prd-li-bat');
  const [quantity, setQuantity] = useState('2');
  const [unitValue, setUnitValue] = useState('');
  const [isCrossBorder, setIsCrossBorder] = useState(false);
  const [isIntraState, setIsIntraState] = useState(true);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [showDisabled, setShowDisabled] = useState(true);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  const catalogQ = useHsnCatalog(selectedCountry, productSearch);
  const evaluateHsn = useEvaluateHsn();
  const declareHsn = useDeclareHsn();

  const countries: any[] = catalogQ.data?.countries || [];
  const activeCountryPolicy = catalogQ.data?.activePolicy;
  const products: any[] = catalogQ.data?.products || [];
  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];
  const evaluation = evaluateHsn.data;

  // Keep state aligned when country changes
  useEffect(() => {
    if (activeCountryPolicy?.defaultStates?.length) {
      const exists = activeCountryPolicy.defaultStates.some((s: any) => s.code === selectedState);
      if (!exists) {
        setSelectedState(activeCountryPolicy.defaultStates[0].code);
      }
    }
  }, [selectedCountry, activeCountryPolicy?.countryCode]);

  // Re-evaluate tax & dynamic country field rules whenever inputs change
  useEffect(() => {
    evaluateHsn.mutate({
      countryCode: selectedCountry,
      stateCode: selectedState,
      productId: selectedProductId,
      quantity: Number(quantity) || 1,
      unitValueLocal: Number(unitValue) > 0 ? Number(unitValue) : undefined,
      isCrossBorder,
      isIntraState,
    });
  }, [selectedCountry, selectedState, selectedProductId, quantity, unitValue, isCrossBorder, isIntraState]);

  const handleCountryChange = (code: string) => {
    setSelectedCountry(code);
    setUnitValue(''); // reset to country default local unit price
    setFields({});    // reset country-specific field values
  };

  const handleDeclare = () => {
    declareHsn.mutate(
      {
        countryCode: selectedCountry,
        stateCode: selectedState,
        productId: selectedProductId,
        quantity: Number(quantity) || 1,
        unitValueLocal: Number(unitValue) > 0 ? Number(unitValue) : undefined,
        isCrossBorder,
        isIntraState,
        fields,
      },
      {
        onSuccess: (res) => {
          Alert.alert(
            'HSN Declaration Saved',
            `Ref: ${res.reference}\n${res.evaluation.product.name} (${res.evaluation.product.hsnCode})\nTotal incl. ${res.evaluation.taxLabel}: ${res.evaluation.currencySymbol}${res.evaluation.tax.grandTotal.toLocaleString()}`
          );
        },
        onError: (err: any) => {
          Alert.alert(
            'Validation Required',
            err?.response?.data?.error?.message || err?.message || 'Fill all required fields for this country.'
          );
        },
      }
    );
  };

  const fieldRules: any[] = evaluation?.fieldRules || [];
  const visibleRules = showDisabled ? fieldRules : fieldRules.filter((f) => f.enabled);
  const enabledCount = fieldRules.filter((f) => f.enabled).length;
  const disabledCount = fieldRules.length - enabledCount;
  const sym = evaluation?.currencySymbol || activeCountryPolicy?.currencySymbol || '₹';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="Product & HSN Tax Engine"
        subtitle="Dynamic multi-country policy & field rules"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 + insets.bottom }}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. Country Selector */}
        <SectionTitle title="1. Select Country Policy" subtitle="Tax rates & form fields adapt automatically" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {countries.map((c) => {
            const active = c.countryCode === selectedCountry;
            return (
              <TouchableOpacity
                key={c.countryCode}
                onPress={() => handleCountryChange(c.countryCode)}
                style={[
                  styles.countryPill,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFF' : colors.text, fontWeight: '800', fontSize: 12.5 }}>
                  {c.countryCode} · {c.countryName}
                </Text>
                <Text style={{ color: active ? colors.accent : colors.textSecondary, fontSize: 10.5, fontWeight: '700' }}>
                  {c.taxLabel} ({c.codeLabel})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* State & Trade Mode */}
        <Card style={{ marginTop: 12 }}>
          <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '800', marginBottom: 6 }}>
            STATE / JURISDICTION
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, marginBottom: 12 }}>
            {(activeCountryPolicy?.defaultStates || []).map((st: any) => {
              const active = st.code === selectedState;
              return (
                <TouchableOpacity
                  key={st.code}
                  onPress={() => setSelectedState(st.code)}
                  style={[
                    styles.statePill,
                    { backgroundColor: active ? colors.accent : colors.surfaceAlt },
                  ]}
                >
                  <Text style={{ color: active ? '#FFF' : colors.text, fontSize: 11.5, fontWeight: '700' }}>
                    {st.name} ({st.code})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>Cross-Border Export / Import</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 11 }}>Enables customs duty, IEC / EORI / Bond fields</Text>
            </View>
            <Switch value={isCrossBorder} onValueChange={setIsCrossBorder} trackColor={{ true: colors.accent }} />
          </View>

          {activeCountryPolicy?.supportsIntraInterState && !isCrossBorder ? (
            <View style={[styles.switchRow, { borderTopWidth: 0.5, borderTopColor: colors.border, marginTop: 6, paddingTop: 10 }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>Intra-State Movement</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                  {isIntraState ? 'ON: CGST + SGST split' : 'OFF: Inter-State IGST'}
                </Text>
              </View>
              <Switch value={isIntraState} onValueChange={setIsIntraState} trackColor={{ true: colors.accent }} />
            </View>
          ) : null}
        </Card>

        {/* 2. Product + HSN Selector */}
        <SectionTitle title={`2. Product & ${evaluation?.codeLabel || 'HSN Code'}`} />
        <TouchableOpacity activeOpacity={0.85} onPress={() => setPickerOpen(true)}>
          <Card style={{ borderColor: colors.accent, borderWidth: 1.5 }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '900' }}>
                  {evaluation?.codeLabel || 'HSN'}: {selectedProduct?.hsnCode || '—'} · {selectedProduct?.category || ''}
                </Text>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15, marginTop: 2 }}>
                  {selectedProduct?.name || 'Select Product'}
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 11.5, marginTop: 3 }}>
                  Tap to switch product / HSN code
                </Text>
              </View>
              <Ionicons name="chevron-down-circle" size={26} color={colors.accent} />
            </View>

            <View style={{ flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
              {selectedProduct?.hazmat ? <StatusChip label="HAZMAT" tone="error" /> : null}
              {selectedProduct?.coldChain ? <StatusChip label="COLD CHAIN" tone="info" /> : null}
              {evaluation?.compliance?.requiresPermit ? (
                <StatusChip label="PERMIT REQUIRED" tone="warning" />
              ) : (
                <StatusChip label="NO PERMIT NEEDED" tone="success" />
              )}
            </View>
          </Card>
        </TouchableOpacity>

        {/* Restriction Banner */}
        {evaluation?.compliance?.requiresPermit ? (
          <Card
            flat
            style={{
              marginTop: 10,
              backgroundColor: '#FFFBEB',
              borderColor: '#FCD34D',
              padding: 12,
            }}
          >
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Ionicons name="warning" size={18} color="#B45309" />
              <Text style={{ color: '#78350F', fontSize: 12, fontWeight: '700', flex: 1 }}>
                {evaluation.countryName} Policy Alert: {evaluation.compliance.permitLabel} is required for HSN {evaluation.product.hsnCode}.
              </Text>
            </View>
          </Card>
        ) : null}

        {/* Quantity & Unit Value */}
        <Card style={{ marginTop: 12 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Input
              label="Quantity (Units)"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              containerStyle={{ flex: 1, marginBottom: 0 }}
            />
            <Input
              label={`Unit Value (${sym.trim()})`}
              value={unitValue}
              onChangeText={setUnitValue}
              keyboardType="numeric"
              placeholder={String(selectedProduct?.localUnitPrice || '')}
              containerStyle={{ flex: 1, marginBottom: 0 }}
            />
          </View>
        </Card>

        {/* 3. Live Tax Breakdown */}
        <SectionTitle title={`3. Live ${evaluation?.taxLabel || 'Tax'} Breakdown`} />
        {!evaluation ? (
          <SkeletonCard height={140} />
        ) : (
          <FadeInView>
            <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.eyebrow}>TOTAL PAYABLE INCL. TAX</Text>
                  <AnimatedCounter
                    value={evaluation.tax.grandTotal}
                    prefix={sym}
                    decimals={2}
                    style={styles.totalAmount}
                  />
                </View>
                <StatusChip label={`${evaluation.tax.effectiveTaxPct}% ${evaluation.taxLabel}`} tone="success" />
              </View>

              <View style={styles.taxBox}>
                <TaxRow label="Taxable Value" value={`${sym}${evaluation.tax.taxableValue.toLocaleString()}`} />
                {evaluation.tax.cgst > 0 ? (
                  <TaxRow label={`CGST (${evaluation.tax.effectiveTaxPct / 2}%)`} value={`${sym}${evaluation.tax.cgst.toLocaleString()}`} />
                ) : null}
                {evaluation.tax.sgst > 0 ? (
                  <TaxRow label={`SGST (${evaluation.tax.effectiveTaxPct / 2}%)`} value={`${sym}${evaluation.tax.sgst.toLocaleString()}`} />
                ) : null}
                {evaluation.tax.igst > 0 ? (
                  <TaxRow label={`IGST (${evaluation.tax.effectiveTaxPct}%)`} value={`${sym}${evaluation.tax.igst.toLocaleString()}`} />
                ) : null}
                {evaluation.tax.otherTax > 0 ? (
                  <TaxRow label={`${evaluation.taxLabel} (${evaluation.tax.effectiveTaxPct}%)`} value={`${sym}${evaluation.tax.otherTax.toLocaleString()}`} />
                ) : null}
                {evaluation.tax.cess > 0 ? (
                  <TaxRow label={`Comp. Cess (${evaluation.tax.cessPct}%)`} value={`${sym}${evaluation.tax.cess.toLocaleString()}`} />
                ) : null}
                {evaluation.tax.customsDuty > 0 ? (
                  <TaxRow label={`Customs Duty (${evaluation.tax.dutyPct}%)`} value={`${sym}${evaluation.tax.customsDuty.toLocaleString()}`} />
                ) : null}
                <TaxRow label="Total Tax & Duty" value={`${sym}${evaluation.tax.totalTax.toLocaleString()}`} accent />
              </View>

              <Text style={styles.policyNote}>{evaluation.policyNote}</Text>
            </Card>
          </FadeInView>
        )}

        {/* 4. Dynamic Country-Policy Fields (AUTO ENABLE / DISABLE) */}
        <SectionTitle
          title="4. Dynamic Country Policy Fields"
          subtitle={`${enabledCount} enabled · ${disabledCount} locked by ${selectedCountry} policy`}
          action={showDisabled ? 'Hide Locked' : 'Show Locked'}
          onAction={() => setShowDisabled((v) => !v)}
        />
        <Card>
          {visibleRules.map((rule) => {
            const isDisabled = !rule.enabled;
            const autoCessValue =
              rule.key === 'cessPct' && rule.enabled ? `${evaluation?.tax?.cessPct || 0}%` : undefined;

            return (
              <View
                key={rule.key}
                style={[
                  styles.dynField,
                  {
                    opacity: isDisabled ? 0.52 : 1,
                    borderColor: isDisabled ? colors.border : rule.required ? colors.accent : colors.border,
                    backgroundColor: isDisabled ? colors.surfaceAlt : colors.surface,
                    borderStyle: isDisabled ? 'dashed' : 'solid',
                  },
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons
                      name={isDisabled ? 'lock-closed' : rule.required ? 'checkmark-circle' : 'create-outline'}
                      size={14}
                      color={isDisabled ? colors.textSecondary : rule.required ? colors.accent : colors.info}
                    />
                    <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '800' }}>
                      {rule.label}
                      {rule.required && !isDisabled ? ' *' : ''}
                    </Text>
                  </View>
                  <StatusChip
                    label={isDisabled ? 'DISABLED' : rule.required ? 'REQUIRED' : 'OPTIONAL'}
                    tone={isDisabled ? 'neutral' : rule.required ? 'warning' : 'info'}
                  />
                </View>

                <Input
                  value={autoCessValue ?? (fields[rule.key] || '')}
                  onChangeText={(txt) => setFields((prev) => ({ ...prev, [rule.key]: txt }))}
                  editable={!isDisabled && rule.key !== 'cessPct'}
                  placeholder={rule.placeholder}
                  containerStyle={{ marginTop: 8, marginBottom: 4 }}
                  style={{
                    backgroundColor: isDisabled ? '#E2E8F0' : colors.surfaceAlt,
                    color: isDisabled ? colors.textSecondary : colors.text,
                  }}
                />
                <Text style={{ color: colors.textSecondary, fontSize: 10.5 }}>{rule.reason}</Text>
              </View>
            );
          })}

          <Button
            title={`Submit ${selectedCountry} HSN Tax Declaration`}
            variant="accent"
            icon="shield-checkmark-outline"
            loading={declareHsn.isPending}
            onPress={handleDeclare}
            style={{ marginTop: 8 }}
          />
        </Card>
      </ScrollView>

      {/* Product / HSN Picker Modal */}
      <Modal visible={pickerOpen} transparent animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, paddingBottom: Math.max(insets.bottom, 20) }]}>
            <View style={styles.rowBetween}>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: '900' }}>
                Select Product & {evaluation?.codeLabel || 'HSN Code'}
              </Text>
              <TouchableOpacity onPress={() => setPickerOpen(false)}>
                <Ionicons name="close-circle" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Input
              placeholder="Search name, HSN code (8507, 3004...), SKU..."
              value={productSearch}
              onChangeText={setProductSearch}
              containerStyle={{ marginTop: 10 }}
            />
            <ScrollView style={{ maxHeight: 380 }}>
              {products.map((p) => {
                const active = p.id === selectedProductId;
                return (
                  <TouchableOpacity
                    key={p.id}
                    onPress={() => {
                      setSelectedProductId(p.id);
                      setUnitValue('');
                      setPickerOpen(false);
                    }}
                    style={[
                      styles.prodRow,
                      {
                        borderBottomColor: colors.border,
                        backgroundColor: active ? `${colors.accent}15` : 'transparent',
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '900' }}>
                        {p.hsnCode} · {p.sku}
                      </Text>
                      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14, marginTop: 2 }}>{p.name}</Text>
                      <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>{p.category} · {p.defaultWeightKg} kg</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12.5 }}>
                        {p.countryRate?.taxPct}% Tax
                      </Text>
                      {p.countryRate?.requiresPermit ? <StatusChip label="PERMIT" tone="warning" /> : null}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const TaxRow: React.FC<{ label: string; value: string; accent?: boolean }> = ({ label, value, accent }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
    <Text style={{ color: accent ? '#FFFFFF' : 'rgba(255,255,255,0.75)', fontSize: 12.5, fontWeight: accent ? '800' : '500' }}>
      {label}
    </Text>
    <Text style={{ color: accent ? '#10B981' : '#FFFFFF', fontSize: accent ? 14 : 12.5, fontWeight: accent ? '900' : '700' }}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  countryPill: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 13, borderWidth: 1.5 },
  statePill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  eyebrow: { color: 'rgba(255,255,255,0.62)', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  totalAmount: { color: '#FFFFFF', fontSize: 28, fontWeight: '900', marginTop: 3 },
  taxBox: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 12, marginTop: 14 },
  policyNote: { color: 'rgba(255,255,255,0.72)', fontSize: 11, marginTop: 10, lineHeight: 16 },
  dynField: { borderWidth: 1, borderRadius: 13, padding: 11, marginBottom: 10 },
  modalBg: { flex: 1, backgroundColor: 'rgba(2,6,23,0.6)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18 },
  prodRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 6, borderBottomWidth: 0.5 },
});
