import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp, ThemeMode } from '../providers/AppContext';
import { LanguageDropdown } from '../components/LanguageDropdown';
import { APP_VARIANT } from '../config/appVariant';
import { mmkvStorage } from '../storage/mmkv';
import { AppHeader, Button, Card, SectionTitle, StatusChip } from '../components/ui';

export const AccountSettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const {
    colors,
    user,
    countryCode,
    stateCode,
    themeMode,
    setThemeMode,
    pushInfo,
    t,
    signOut,
  } = useApp();

  const sections = [
    {
      title: 'Business & Compliance',
      rows: [
        { icon: 'person-outline' as const, label: 'Edit Profile & Bank Info', sub: user?.companyName || 'Update GST, address & contact', onPress: () => navigation.navigate('Profile') },
        { icon: 'shield-checkmark-outline' as const, label: 'KYC Verification', sub: `Status: ${user?.kycStatus || 'PENDING'}`, badge: user?.kycStatus, onPress: () => navigation.navigate('Kyc') },
        { icon: 'globe-outline' as const, label: 'Regional Policy & GST', sub: `Active: ${stateCode}, ${countryCode}`, onPress: () => navigation.navigate('Profile') },
      ],
    },
    {
      title: 'Finance & Operations',
      rows: [
        { icon: 'analytics-outline' as const, label: 'Monetary Analytics & Payouts', sub: 'Earnings, GST split, TDS & bank ledger', onPress: () => navigation.navigate('MainTabs', { screen: 'AnalyticsTab' }) },
        { icon: 'pricetag-outline' as const, label: 'Product & HSN Tax Engine', sub: 'Dynamic multi-country tax & field rules', onPress: () => navigation.navigate('HsnTax') },
        { icon: 'card-outline' as const, label: 'Invoices & Transactions', sub: 'GST-itemized receipts & payment history', onPress: () => navigation.navigate('Payments') },
        { icon: 'archive-outline' as const, label: 'Packaging & Quote Calculator', sub: 'Volumetric weight & regional rates', onPress: () => navigation.navigate('Book') },
        { icon: 'sparkles-outline' as const, label: 'AI Operations Assistant', sub: 'Track orders, GST & policy guidance', onPress: () => navigation.navigate('AiBot') },
        { icon: 'time-outline' as const, label: 'Activity History', sub: 'Audit log of orders, payouts & KYC', onPress: () => navigation.navigate('History') },
      ],
    },
    {
      title: 'Device & Permissions',
      rows: [
        {
          icon: 'lock-open-outline' as const,
          label: 'Permissions Manager',
          sub: 'Notifications (FCM), GPS, Camera & Storage',
          badge: pushInfo?.granted ? 'OK' : 'CHECK',
          onPress: () => navigation.navigate('Permissions'),
        },
      ],
    },
    {
      title: 'Support & Legal',
      rows: [
        { icon: 'help-circle-outline' as const, label: t('drawer_faq'), sub: 'Searchable help center', onPress: () => navigation.navigate('Faq') },
        { icon: 'headset-outline' as const, label: t('drawer_support'), sub: 'Open & track support tickets', onPress: () => navigation.navigate('Support') },
        { icon: 'document-text-outline' as const, label: t('drawer_terms'), sub: `${stateCode}, ${countryCode} terms`, onPress: () => navigation.navigate('Legal', { type: 'terms' }) },
        { icon: 'lock-closed-outline' as const, label: t('drawer_privacy'), sub: `${stateCode}, ${countryCode} privacy`, onPress: () => navigation.navigate('Legal', { type: 'privacy' }) },
        { icon: 'star-outline' as const, label: t('drawer_rate'), sub: 'Share carrier app feedback', onPress: () => navigation.navigate('RateApp') },
      ],
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Account & Settings" subtitle="Business profile, permissions & preferences" />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 + insets.bottom }}>
        {/* Account Hero Card */}
        <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
          <View style={styles.heroRow}>
            <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
              <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 19 }}>{user?.avatarInitials || 'VR'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#FFF', fontSize: 17.5, fontWeight: '900' }}>
                {user ? `${user.firstName} ${user.lastName}` : 'Carrier Partner'}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>{user?.email}</Text>
              <Text style={{ color: colors.accent, fontSize: 11.5, fontWeight: '700', marginTop: 2 }}>
                {user?.companyName || APP_VARIANT.appName}
              </Text>
            </View>
            <StatusChip label={user?.kycStatus || 'ACTIVE'} tone="success" />
          </View>
          <Button
            title="Edit Profile & Bank Details"
            variant="accent"
            small
            icon="create-outline"
            onPress={() => navigation.navigate('Profile')}
            style={{ marginTop: 14 }}
          />
        </Card>

        {/* Quick Appearance & Language */}
        <SectionTitle title="Quick Preferences" />
        <Card>
          <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '800', marginBottom: 6 }}>
            APPEARANCE ({themeMode.toUpperCase()})
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
            {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => (
              <Button
                key={m}
                title={m.toUpperCase()}
                small
                variant={themeMode === m ? 'accent' : 'soft'}
                onPress={() => setThemeMode(m)}
                style={{ flex: 1 }}
              />
            ))}
          </View>

          <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '800', marginBottom: 6 }}>
            LANGUAGE
          </Text>
          <LanguageDropdown />
        </Card>

        {/* Grouped Menu Sections */}
        {sections.map((sec) => (
          <View key={sec.title}>
            <SectionTitle title={sec.title} />
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              {sec.rows.map((r, idx) => (
                <TouchableOpacity
                  key={r.label}
                  onPress={r.onPress}
                  style={[
                    styles.rowItem,
                    idx < sec.rows.length - 1 ? { borderBottomWidth: 1, borderBottomColor: colors.border } : undefined,
                  ]}
                >
                  <View style={[styles.rowIcon, { backgroundColor: colors.surfaceAlt }]}>
                    <Ionicons name={r.icon} size={18} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '700' }}>{r.label}</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 11.5, marginTop: 1 }}>{r.sub}</Text>
                  </View>
                  {(r as any).badge ? <StatusChip label={String((r as any).badge)} /> : null}
                  <Ionicons name="chevron-forward" size={17} color={colors.textSecondary} />
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        ))}

        <Text style={{ color: colors.textSecondary, fontSize: 11, textAlign: 'center', marginTop: 18 }}>
          {APP_VARIANT.appName} v{APP_VARIANT.version} · Storage: {mmkvStorage.engine} · Push: {pushInfo?.mode || 'Ready'}
        </Text>

        <Button
          title={t('drawer_logout')}
          variant="danger"
          icon="log-out-outline"
          onPress={signOut}
          style={{ marginTop: 14 }}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  langChip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999 },
  rowItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
