import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { useAuth } from '../../context/AuthContext';
import { pingBackendHealth } from '../../services/api';
import { ROLE_META } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { AppInput, Card, PrimaryButton, SectionHeader, StatusBadge } from '../../components/ui';

const PRIMARY_SWATCHES = ['#1E2238', '#0F4C81', '#065F46', '#4C1D95', '#B91C1C', '#0F766E'];
const ACCENT_SWATCHES = ['#84CC16', '#F97316', '#FACC15', '#06B6D4', '#EC4899', '#38BDF8'];

export const SettingsScreen: React.FC = () => {
  const { brand, colors, presets, isDark, selectTenant, updateCustomBrand, resetCustomBrand, toggleThemeMode } = useBrand();
  const { user, primaryRole, isDemo, logout } = useAuth();

  const [appName, setAppName] = useState(brand.appName);
  const [companyName, setCompanyName] = useState(brand.companyName);
  const [initials, setInitials] = useState(brand.logoInitials);
  const [apiUrl, setApiUrl] = useState(brand.apiBaseUrl);
  const [supportEmail, setSupportEmail] = useState(brand.supportEmail);
  const [primaryHex, setPrimaryHex] = useState(brand.light.primary);
  const [accentHex, setAccentHex] = useState(brand.light.accent);
  const [healthResult, setHealthResult] = useState<string | null>(null);

  const syncFields = (b: typeof brand) => {
    setAppName(b.appName);
    setCompanyName(b.companyName);
    setInitials(b.logoInitials);
    setApiUrl(b.apiBaseUrl);
    setSupportEmail(b.supportEmail);
    setPrimaryHex(b.light.primary);
    setAccentHex(b.light.accent);
  };

  const handleApplyBrand = async () => {
    await updateCustomBrand({
      appName,
      companyName,
      logoInitials: initials,
      apiBaseUrl: apiUrl,
      supportEmail,
      primaryColor: /^#[0-9A-Fa-f]{6}$/.test(primaryHex) ? primaryHex : undefined,
      accentColor: /^#[0-9A-Fa-f]{6}$/.test(accentHex) ? accentHex : undefined,
    });
    Alert.alert('White-Label Updated', 'Custom branding & API endpoint applied live across the entire app.');
  };

  const handlePing = async () => {
    setHealthResult('Checking...');
    const res = await pingBackendHealth();
    setHealthResult(res.ok ? `Connected (${res.latencyMs}ms · ${res.message})` : `Offline (${res.message})`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader title="White-Label Studio" subtitle="Branding, Tenants & Diagnostics" />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>
                {user?.firstName} {user?.lastName}
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>
                {user?.email} · {ROLE_META[primaryRole].label}
              </Text>
            </View>
            <StatusBadge label={isDemo ? 'DEMO' : 'LIVE API'} tone={isDemo ? 'warning' : 'success'} />
          </View>
          <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
            <Text style={{ color: colors.text, fontWeight: '600', fontSize: 13 }}>Dark Mode</Text>
            <Switch value={isDark} onValueChange={toggleThemeMode} trackColor={{ true: colors.accent }} />
          </View>
        </Card>

        <SectionHeader title="White-Label Tenant Presets" />
        <View style={{ gap: 8 }}>
          {presets.map((t) => {
            const active = t.id === brand.id;
            return (
              <TouchableOpacity
                key={t.id}
                onPress={async () => {
                  await selectTenant(t.id);
                  syncFields(t);
                }}
              >
                <Card style={[styles.presetCard, active ? { borderColor: colors.accent, borderWidth: 2 } : undefined]}>
                  <View style={[styles.presetLogo, { backgroundColor: t.light.primary }]}>
                    <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 13 }}>{t.logoInitials}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>{t.appName}</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 11 }}>{t.companyName}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    <View style={[styles.dot, { backgroundColor: t.light.primary }]} />
                    <View style={[styles.dot, { backgroundColor: t.light.accent }]} />
                  </View>
                  {active ? <Ionicons name="checkmark-circle" size={20} color={colors.success} /> : null}
                </Card>
              </TouchableOpacity>
            );
          })}
        </View>

        <SectionHeader title="Custom Brand Editor" />
        <Card>
          <AppInput label="App Name" value={appName} onChangeText={setAppName} />
          <AppInput label="Company Name" value={companyName} onChangeText={setCompanyName} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <AppInput label="Logo Initials" value={initials} onChangeText={setInitials} maxLength={3} containerStyle={{ width: 110 }} />
            <AppInput label="Support Email" value={supportEmail} onChangeText={setSupportEmail} containerStyle={{ flex: 1 }} autoCapitalize="none" />
          </View>
          <AppInput
            label="Backend API Base URL"
            value={apiUrl}
            onChangeText={setApiUrl}
            autoCapitalize="none"
            helperText="Use your LAN IP (e.g. http://192.168.1.x:5001/api/v1) on physical phones."
          />

          <Text style={{ color: colors.text, fontWeight: '600', fontSize: 13, marginBottom: 6 }}>Primary Color</Text>
          <View style={styles.swatchRow}>
            {PRIMARY_SWATCHES.map((hex) => (
              <TouchableOpacity
                key={hex}
                onPress={() => setPrimaryHex(hex)}
                style={[styles.bigSwatch, { backgroundColor: hex, borderColor: primaryHex === hex ? colors.text : 'transparent' }]}
              />
            ))}
          </View>

          <Text style={{ color: colors.text, fontWeight: '600', fontSize: 13, marginTop: 10, marginBottom: 6 }}>Accent Color</Text>
          <View style={styles.swatchRow}>
            {ACCENT_SWATCHES.map((hex) => (
              <TouchableOpacity
                key={hex}
                onPress={() => setAccentHex(hex)}
                style={[styles.bigSwatch, { backgroundColor: hex, borderColor: accentHex === hex ? colors.text : 'transparent' }]}
              />
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <PrimaryButton title="Apply Brand" variant="accent" icon="color-wand-outline" onPress={handleApplyBrand} style={{ flex: 1 }} />
            <PrimaryButton
              title="Reset"
              variant="outline"
              onPress={async () => {
                await resetCustomBrand();
                const base = presets.find((p) => p.id === brand.id) || presets[0];
                syncFields(base);
              }}
            />
          </View>
        </Card>

        <SectionHeader title="Feature Flags (Tenant Config)" />
        <Card>
          {(
            [
              ['vendorPortal', 'Vendor Portal & Onboarding'],
              ['subscriptions', 'Vendor Subscriptions & Plans'],
              ['fleetTelematics', 'Fleet Telematics Tracking'],
              ['multiModalBooking', 'Multi-Modal Booking'],
              ['documentVault', 'Compliance Document Vault'],
              ['adminReview', 'Admin Vendor Approvals'],
            ] as const
          ).map(([key, label]) => (
            <View key={key} style={[styles.flagRow, { borderBottomColor: colors.border }]}>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600' }}>{label}</Text>
              <Switch
                value={Boolean(brand.features[key])}
                onValueChange={(val) => updateCustomBrand({ features: { [key]: val } })}
                trackColor={{ true: colors.accent }}
              />
            </View>
          ))}
        </Card>

        <SectionHeader title="Backend Diagnostics" />
        <Card>
          <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 10 }}>
            Endpoint: {brand.apiBaseUrl}
          </Text>
          {healthResult ? (
            <Text style={{ color: healthResult.startsWith('Connected') ? colors.success : colors.warning, fontSize: 12, fontWeight: '700', marginBottom: 10 }}>
              {healthResult}
            </Text>
          ) : null}
          <PrimaryButton title="Ping Backend /health" variant="outline" icon="pulse-outline" small onPress={handlePing} />
        </Card>

        <View style={{ marginTop: 18 }}>
          <PrimaryButton title="Sign Out" variant="danger" icon="log-out-outline" onPress={logout} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1 },
  presetCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  presetLogo: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6 },
  swatchRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  bigSwatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 2.5 },
  flagRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 0.5 },
});
