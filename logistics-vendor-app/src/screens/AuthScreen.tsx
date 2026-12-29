import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { APP_VARIANT } from '../config/appVariant';
import { useApp } from '../providers/AppContext';
import { Button, Card, Input } from '../components/ui';
import { FadeInView } from '../components/Animations';

export const AuthScreen: React.FC = () => {
  const { colors, signIn, register, t, countryCode, stateCode } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(APP_VARIANT.defaultEmail);
  const [password, setPassword] = useState('LogisticsPass2026!');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
      } else {
        if (!firstName.trim() || !email.trim()) {
          Alert.alert('Missing fields', 'Please enter your name and email.');
          setLoading(false);
          return;
        }
        await register({ firstName, lastName, email, password, companyName, gstNumber });
      }
    } catch (err: any) {
      Alert.alert('Authentication Failed', err?.response?.data?.error?.message || err?.message || 'Check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <FadeInView>
            <View style={[styles.hero, { backgroundColor: colors.primary }]}>
              <View style={[styles.logo, { backgroundColor: colors.accent }]}>
                <Ionicons
                  name={APP_VARIANT.appType === 'vendor' ? 'business-outline' : 'cube-outline'}
                  size={28}
                  color={colors.accentText}
                />
              </View>
              <Text style={styles.heroTitle}>{APP_VARIANT.appName}</Text>
              <Text style={styles.heroSub}>{APP_VARIANT.tagline}</Text>
              <View style={styles.regionPill}>
                <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '700' }}>
                  {APP_VARIANT.badgeText} · {stateCode}, {countryCode}
                </Text>
              </View>
            </View>
          </FadeInView>

          <FadeInView delay={90}>
            <Card style={{ marginTop: 18 }}>
              <View style={[styles.tabRow, { backgroundColor: colors.surfaceAlt }]}>
                {(['login', 'register'] as const).map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setMode(m)}
                    style={[styles.tabBtn, { backgroundColor: mode === m ? colors.primary : 'transparent' }]}
                  >
                    <Text style={{ color: mode === m ? '#FFF' : colors.textSecondary, fontWeight: '700', fontSize: 13 }}>
                      {m === 'login' ? t('sign_in') : t('register')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {mode === 'register' ? (
                <>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Input label="First Name" value={firstName} onChangeText={setFirstName} containerStyle={{ flex: 1 }} />
                    <Input label="Last Name" value={lastName} onChangeText={setLastName} containerStyle={{ flex: 1 }} />
                  </View>
                  <Input label="Company Name" value={companyName} onChangeText={setCompanyName} />
                  <Input label="GST / Tax ID (Optional)" value={gstNumber} onChangeText={setGstNumber} />
                </>
              ) : null}

              <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />

              <Button
                title={mode === 'login' ? t('sign_in') : t('register')}
                variant="accent"
                loading={loading}
                onPress={handleSubmit}
                icon={mode === 'login' ? 'log-in-outline' : 'person-add-outline'}
              />

              {mode === 'login' ? (
                <Text style={{ color: colors.textSecondary, fontSize: 11.5, textAlign: 'center', marginTop: 12 }}>
                  Demo: {APP_VARIANT.defaultEmail} / LogisticsPass2026!
                </Text>
              ) : null}
            </Card>
          </FadeInView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  hero: { borderRadius: 22, padding: 22, alignItems: 'center' },
  logo: { width: 62, height: 62, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  heroTitle: { color: '#FFF', fontSize: 22, fontWeight: '900' },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  regionPill: { marginTop: 12, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)' },
  tabRow: { flexDirection: 'row', borderRadius: 12, padding: 4, marginBottom: 14 },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
});
