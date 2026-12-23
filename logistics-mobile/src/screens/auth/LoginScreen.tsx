import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { useAuth } from '../../context/AuthContext';
import { AppInput, Card, PrimaryButton } from '../../components/ui';
import { ROLE_META, UserRoleType } from '../../types';

const DEMO_ROLE_ORDER: UserRoleType[] = [
  'VENDOR',
  'ADMIN',
  'SUPER_ADMIN',
  'CUSTOMER',
  'LOGISTICS_OPERATOR',
  'WAREHOUSE_MANAGER',
  'SUPPLIER',
  'PROCUREMENT_MANAGER',
  'FINANCE_MANAGER',
  'IMPORT_EXPORT_MANAGER',
];

export const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { brand, colors, presets, selectTenant, isDark, toggleThemeMode } = useBrand();
  const { login, loginDemo } = useAuth();

  const [email, setEmail] = useState('vendor@logistics.io');
  const [password, setPassword] = useState('LogisticsPass2026!');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      Alert.alert('Sign In Notice', res.error || 'Could not sign in.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={[styles.hero, { backgroundColor: colors.primary }]}>
            <View style={styles.heroTop}>
              <View style={[styles.logoBadge, { backgroundColor: colors.accent }]}>
                <Text style={{ color: colors.accentText, fontSize: 18, fontWeight: '900' }}>{brand.logoInitials}</Text>
              </View>
              <TouchableOpacity onPress={toggleThemeMode} style={styles.themeBtn}>
                <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.heroTitle}>{brand.appName}</Text>
            <Text style={styles.heroSub}>{brand.tagline}</Text>
            <Text style={styles.heroCompany}>{brand.companyName}</Text>
          </View>

          {brand.features.allowTenantSwitch ? (
            <View style={{ marginTop: 14 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '700', marginBottom: 8, letterSpacing: 0.6 }}>
                WHITE-LABEL BRAND PREVIEW
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {presets.map((t) => {
                  const active = t.id === brand.id;
                  return (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() => selectTenant(t.id)}
                      style={[
                        styles.tenantPill,
                        {
                          backgroundColor: active ? colors.primary : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <View style={[styles.swatch, { backgroundColor: t.light.accent }]} />
                      <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 12, fontWeight: '700' }}>
                        {t.shortName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          <Card style={{ marginTop: 16 }}>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: 4 }}>Sign In</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 13, marginBottom: 14 }}>
              Unified mobile workspace for all 10 logistics & vendor roles.
            </Text>

            <AppInput
              label="Work Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="name@company.com"
            />
            <AppInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
            />

            <PrimaryButton title="Sign In to Portal" onPress={handleLogin} loading={loading} icon="log-in-outline" />

            <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.registerLink}>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                New carrier or shipper?{' '}
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Register & Onboard</Text>
              </Text>
            </TouchableOpacity>
          </Card>

          <Card style={{ marginTop: 14 }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800', marginBottom: 4 }}>
              Instant Role Demo Access
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 10 }}>
              Tap any role to explore its tailored workflow immediately (no DB required):
            </Text>
            <View style={styles.roleGrid}>
              {DEMO_ROLE_ORDER.map((r) => {
                const isVendorRole = r === 'VENDOR';
                return (
                  <TouchableOpacity
                    key={r}
                    onPress={() => loginDemo(r)}
                    style={[
                      styles.roleChip,
                      {
                        backgroundColor: isVendorRole ? `${colors.accent}30` : colors.surfaceAlt,
                        borderColor: isVendorRole ? colors.accent : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 12,
                        fontWeight: isVendorRole ? '800' : '600',
                      }}
                    >
                      {ROLE_META[r].shortLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>

          <Text style={[styles.footer, { color: colors.textSecondary }]}>
            Support: {brand.supportEmail} · API: {brand.apiBaseUrl}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    paddingBottom: 36,
  },
  hero: {
    borderRadius: 22,
    padding: 20,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
  },
  heroSub: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 14,
    marginTop: 4,
    fontWeight: '600',
  },
  heroCompany: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    marginTop: 6,
  },
  tenantPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  registerLink: {
    marginTop: 14,
    alignItems: 'center',
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  footer: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 16,
  },
});
