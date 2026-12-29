import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { APP_VARIANT } from '../config/appVariant';
import { useApp } from '../providers/AppContext';
import { mmkvStorage, STORAGE_KEYS } from '../storage/mmkv';
import { api } from '../services/api';
import { Button, Card, Input } from '../components/ui';
import { LanguageDropdown } from '../components/LanguageDropdown';
import { FadeInView } from '../components/Animations';

export const AuthScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { colors, signIn, socialSignIn, register, t, countryCode, stateCode } = useApp();

  const savedEmail = mmkvStorage.getString(STORAGE_KEYS.SAVED_EMAIL);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(savedEmail || APP_VARIANT.defaultEmail);
  const [password, setPassword] = useState('LogisticsPass2026!');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState<boolean>(
    mmkvStorage.getString(STORAGE_KEYS.REMEMBER_ME) !== 'false'
  );
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  // Forgot Password OTP Flow Modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotEmail, setForgotEmail] = useState(email);
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  // Terms & Privacy Policy Modal (accessible before login!)
  const [legalModal, setLegalModal] = useState<{ open: boolean; type: 'terms' | 'privacy'; title: string; content: string; version: string }>({
    open: false,
    type: 'terms',
    title: '',
    content: '',
    version: '',
  });

  const openLegal = async (type: 'terms' | 'privacy') => {
    try {
      const res = await api.get(`/mobile/legal/${type}`, { params: { country: countryCode, state: stateCode } });
      const d = res.data.data;
      setLegalModal({
        open: true,
        type,
        title: type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions',
        content: d.content,
        version: `${d.version} · ${d.stateName}, ${d.countryName}`,
      });
    } catch {
      setLegalModal({
        open: true,
        type,
        title: type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions',
        content: 'Regional policy details load directly from the backend. Please ensure the backend server is reachable.',
        version: `${stateCode}, ${countryCode}`,
      });
    }
  };

  const handleSubmit = async () => {
    if (mode === 'register' && !acceptedTerms) {
      Alert.alert('Accept Policies', 'Please accept the Terms & Conditions and Privacy Policy to create an account.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn(email, password, rememberMe);
      } else {
        if (!firstName.trim() || !email.trim()) {
          Alert.alert('Missing Fields', 'Please enter your first name and email.');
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

  const handleSocial = async (provider: 'google' | 'apple' | 'microsoft') => {
    if (mode === 'register' && !acceptedTerms) {
      Alert.alert('Accept Policies', 'Please accept Terms & Conditions and Privacy Policy before continuing.');
      return;
    }
    setSocialLoading(provider);
    try {
      await socialSignIn(provider);
    } catch (err: any) {
      Alert.alert('Social Sign-In Error', err?.response?.data?.error?.message || err?.message || 'Unable to sign in.');
    } finally {
      setSocialLoading(null);
    }
  };

  const sendResetOtp = async () => {
    setForgotLoading(true);
    try {
      const res = await api.post('/mobile/auth/forgot-password', { email: forgotEmail });
      const d = res.data.data;
      setDevOtpHint(d.devOtp || '123456');
      setForgotStep(2);
      Alert.alert('OTP Sent', `${d.message}${d.devOtp ? `\n\nDev OTP: ${d.devOtp}` : ''}`);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.error?.message || 'Could not send OTP.');
    } finally {
      setForgotLoading(false);
    }
  };

  const confirmReset = async () => {
    setForgotLoading(true);
    try {
      const res = await api.post('/mobile/auth/reset-password', { email: forgotEmail, otp, newPassword });
      Alert.alert('Password Reset', res.data.data.message);
      setForgotOpen(false);
      setForgotStep(1);
      setOtp('');
      setNewPassword('');
    } catch (err: any) {
      Alert.alert('Reset Failed', err?.response?.data?.error?.message || 'Invalid OTP or password.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) + 20 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Premium Curved Hero */}
          <View style={[styles.hero, { backgroundColor: colors.primary, paddingTop: insets.top + 26 }]}>
            <View style={{ alignSelf: 'flex-end', marginBottom: 8 }}>
              <LanguageDropdown compact />
            </View>
            <View style={[styles.logoBox, { backgroundColor: colors.accent }]}>
              <Ionicons name="cube-outline" size={30} color="#FFF" />
            </View>
            <Text style={styles.heroTitle}>{APP_VARIANT.appName}</Text>
            <Text style={styles.heroSub}>{APP_VARIANT.tagline}</Text>
            <View style={styles.regionBadge}>
              <Ionicons name="shield-checkmark" size={12} color="#93C5FD" />
              <Text style={{ color: '#DBEAFE', fontSize: 11, fontWeight: '700' }}>
                {stateCode}, {countryCode} · Live GST & Policies
              </Text>
            </View>
          </View>

          <View style={{ paddingHorizontal: 16, marginTop: -22 }}>
            <FadeInView>
              <Card style={{ padding: 18 }}>
                {/* Sign In / Sign Up Switcher */}
                <View style={[styles.segment, { backgroundColor: colors.surfaceAlt }]}>
                  {(['login', 'register'] as const).map((m) => {
                    const active = mode === m;
                    return (
                      <TouchableOpacity
                        key={m}
                        onPress={() => setMode(m)}
                        style={[styles.segBtn, { backgroundColor: active ? colors.primary : 'transparent' }]}
                      >
                        <Text style={{ color: active ? '#FFF' : colors.textSecondary, fontWeight: '800', fontSize: 13 }}>
                          {m === 'login' ? t('sign_in') : t('register')}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {mode === 'register' ? (
                  <>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Input label="First Name" value={firstName} onChangeText={setFirstName} containerStyle={{ flex: 1 }} />
                      <Input label="Last Name" value={lastName} onChangeText={setLastName} containerStyle={{ flex: 1 }} />
                    </View>
                    <Input label="Company Name (Optional)" value={companyName} onChangeText={setCompanyName} />
                    <Input label="GST / Tax ID (Optional)" value={gstNumber} onChangeText={setGstNumber} />
                  </>
                ) : null}

                <Input
                  label="Email Address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="you@company.com"
                />

                <View>
                  <Input
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPass}
                    placeholder="••••••••"
                    containerStyle={{ marginBottom: 6 }}
                  />
                  <TouchableOpacity onPress={() => setShowPass((s) => !s)} style={styles.eyeBtn}>
                    <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                {/* Remember Me & Forgot Password */}
                <View style={styles.utilRow}>
                  <TouchableOpacity onPress={() => setRememberMe((v) => !v)} style={styles.checkRow}>
                    <Ionicons
                      name={rememberMe ? 'checkbox' : 'square-outline'}
                      size={20}
                      color={rememberMe ? colors.accent : colors.textSecondary}
                    />
                    <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600' }}>Remember me</Text>
                  </TouchableOpacity>

                  {mode === 'login' ? (
                    <TouchableOpacity onPress={() => { setForgotEmail(email); setForgotOpen(true); }}>
                      <Text style={{ color: colors.accent, fontSize: 12.5, fontWeight: '700' }}>Forgot Password?</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                {/* Terms & Privacy Acceptance */}
                {mode === 'register' ? (
                  <TouchableOpacity onPress={() => setAcceptedTerms((v) => !v)} style={[styles.checkRow, { marginTop: 10, marginBottom: 4 }]}>
                    <Ionicons
                      name={acceptedTerms ? 'checkbox' : 'square-outline'}
                      size={20}
                      color={acceptedTerms ? colors.accent : colors.textSecondary}
                    />
                    <Text style={{ color: colors.textSecondary, fontSize: 12, flex: 1 }}>
                      I agree to the{' '}
                      <Text onPress={() => { void openLegal('terms'); }} style={{ color: colors.accent, fontWeight: '700' }}>
                        Terms & Conditions
                      </Text>{' '}
                      and{' '}
                      <Text onPress={() => { void openLegal('privacy'); }} style={{ color: colors.accent, fontWeight: '700' }}>
                        Privacy Policy
                      </Text>
                    </Text>
                  </TouchableOpacity>
                ) : null}

                <Button
                  title={mode === 'login' ? 'Sign In Securely' : 'Create Express Account'}
                  variant="accent"
                  loading={loading}
                  onPress={handleSubmit}
                  icon={mode === 'login' ? 'arrow-forward-circle-outline' : 'person-add-outline'}
                  style={{ marginTop: 12 }}
                />

                {/* Social Login Divider */}
                <View style={styles.dividerRow}>
                  <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                  <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '700' }}>
                    OR {mode === 'login' ? 'SIGN IN' : 'SIGN UP'} WITH
                  </Text>
                  <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                </View>

                {/* Social Login Buttons */}
                <View style={styles.socialRow}>
                  {[
                    { id: 'google' as const, label: 'Google', icon: 'logo-google' as const, tint: '#EA4335' },
                    { id: 'apple' as const, label: 'Apple', icon: 'logo-apple' as const, tint: colors.text },
                    { id: 'microsoft' as const, label: 'SSO', icon: 'logo-microsoft' as const, tint: '#0284C7' },
                  ].map((s) => (
                    <TouchableOpacity
                      key={s.id}
                      disabled={Boolean(socialLoading)}
                      onPress={() => { void handleSocial(s.id); }}
                      style={[styles.socialBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
                    >
                      <Ionicons name={s.icon} size={18} color={s.tint} />
                      <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '700' }}>
                        {socialLoading === s.id ? '...' : s.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Terms & Privacy Policy Links (Login screen footer) */}
                <View style={styles.legalLinks}>
                  <TouchableOpacity onPress={() => { void openLegal('terms'); }}>
                    <Text style={{ color: colors.accent, fontSize: 12, fontWeight: '700' }}>Terms & Conditions</Text>
                  </TouchableOpacity>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}> · </Text>
                  <TouchableOpacity onPress={() => { void openLegal('privacy'); }}>
                    <Text style={{ color: colors.accent, fontSize: 12, fontWeight: '700' }}>Privacy Policy</Text>
                  </TouchableOpacity>
                </View>
              </Card>

              <Text style={{ color: colors.textSecondary, fontSize: 11, textAlign: 'center', marginTop: 14 }}>
                Demo: {APP_VARIANT.defaultEmail} / LogisticsPass2026!
              </Text>
            </FadeInView>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password OTP Modal */}
      <Modal visible={forgotOpen} transparent animationType="slide" onRequestClose={() => setForgotOpen(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, paddingBottom: Math.max(insets.bottom, 22) }]}>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>
              {forgotStep === 1 ? 'Reset Password' : 'Verify OTP & Set New Password'}
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12.5, marginTop: 4, marginBottom: 14 }}>
              {forgotStep === 1
                ? 'We will send a 6-digit verification code to your email.'
                : `Enter OTP sent to ${forgotEmail}${devOtpHint ? ` (Dev: ${devOtpHint})` : ''}`}
            </Text>

            {forgotStep === 1 ? (
              <Input label="Account Email" value={forgotEmail} onChangeText={setForgotEmail} autoCapitalize="none" keyboardType="email-address" />
            ) : (
              <>
                <Input label="6-Digit OTP" value={otp} onChangeText={setOtp} keyboardType="number-pad" placeholder="123456" />
                <Input label="New Password" value={newPassword} onChangeText={setNewPassword} secureTextEntry placeholder="Min 6 characters" />
              </>
            )}

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
              <Button title="Cancel" variant="outline" onPress={() => { setForgotOpen(false); setForgotStep(1); }} style={{ flex: 1 }} />
              <Button
                title={forgotStep === 1 ? 'Send OTP' : 'Reset Password'}
                variant="accent"
                loading={forgotLoading}
                onPress={forgotStep === 1 ? () => { void sendResetOtp(); } : () => { void confirmReset(); }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Pre-Login Legal Policy Modal */}
      <Modal visible={legalModal.open} transparent animationType="fade" onRequestClose={() => setLegalModal((l) => ({ ...l, open: false }))}>
        <View style={styles.modalBg}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, maxHeight: '78%', paddingBottom: Math.max(insets.bottom, 20) }]}>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>{legalModal.title}</Text>
            <Text style={{ color: colors.accent, fontSize: 11.5, fontWeight: '700', marginTop: 2, marginBottom: 10 }}>
              Version {legalModal.version}
            </Text>
            <ScrollView style={{ marginBottom: 14 }}>
              <Text style={{ color: colors.text, fontSize: 13.5, lineHeight: 22 }}>{legalModal.content}</Text>
            </ScrollView>
            <Button title="Close" variant="primary" onPress={() => setLegalModal((l) => ({ ...l, open: false }))} />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingBottom: 46, paddingHorizontal: 20, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  logoBox: { width: 62, height: 62, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  heroTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', letterSpacing: -0.3 },
  heroSub: { color: 'rgba(255,255,255,0.78)', fontSize: 13, marginTop: 4 },
  regionBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(37,99,235,0.28)' },
  segment: { flexDirection: 'row', borderRadius: 13, padding: 4, marginBottom: 16 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  eyeBtn: { position: 'absolute', right: 12, top: 34, padding: 4 },
  utilRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 16 },
  dividerLine: { flex: 1, height: 1 },
  socialRow: { flexDirection: 'row', gap: 8 },
  socialBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11, borderRadius: 12, borderWidth: 1 },
  legalLinks: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 14 },
  modalBg: { flex: 1, backgroundColor: 'rgba(5,9,22,0.62)', justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
});
