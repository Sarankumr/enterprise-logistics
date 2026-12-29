import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp, ThemeMode } from '../providers/AppContext';
import { useRegionalPolicies } from '../hooks/useActions';
import { LanguageDropdown } from '../components/LanguageDropdown';
import { api, getApiUrl, setApiUrl } from '../services/api';
import { mmkvStorage } from '../storage/mmkv';
import { AppHeader, Button, Card, Input, SectionTitle, StatusChip } from '../components/ui';

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const {
    colors,
    user,
    refreshProfile,
    countryCode,
    stateCode,
    setRegion,
    language,
    setLanguage,
    themeMode,
    setThemeMode,
    t,
    pushInfo,
    signOut,
  } = useApp();
  const policiesQ = useRegionalPolicies();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [gstNumber, setGstNumber] = useState(user?.gstNumber || '');
  const [address, setAddress] = useState(user?.address || '');
  const [apiUrlInput, setApiUrlInput] = useState(getApiUrl());
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      setApiUrl(apiUrlInput);
      await api.put('/mobile/profile', {
        firstName,
        lastName,
        phoneNumber,
        companyName,
        gstNumber,
        address,
        countryCode,
        stateCode,
        language,
        theme: themeMode,
      });
      await refreshProfile();
      Alert.alert('Profile Saved', 'Your profile, region & preferences have been synced with the backend.');
    } catch (e: any) {
      Alert.alert('Save Failed', e?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={t('drawer_profile')} subtitle="Edit profile, region, language & theme" showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Card>
          <View style={styles.top}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 18 }}>{user?.avatarInitials || 'U'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{user?.firstName} {user?.lastName}</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{user?.email}</Text>
            </View>
            <StatusChip label={user?.kycStatus || 'PENDING'} />
          </View>
        </Card>

        <SectionTitle title="Edit Profile Details" />
        <Card>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Input label="First Name" value={firstName} onChangeText={setFirstName} containerStyle={{ flex: 1 }} />
            <Input label="Last Name" value={lastName} onChangeText={setLastName} containerStyle={{ flex: 1 }} />
          </View>
          <Input label="Phone" value={phoneNumber} onChangeText={setPhoneNumber} />
          <Input label="Company Name" value={companyName} onChangeText={setCompanyName} />
          <Input label="GST / Tax ID" value={gstNumber} onChangeText={setGstNumber} />
          <Input label="Address" value={address} onChangeText={setAddress} />
        </Card>

        <SectionTitle title={t('region_gst')} />
        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            {(policiesQ.data || []).map((p: any) => {
              const active = p.countryCode === countryCode && p.stateCode === stateCode;
              return (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => setRegion(p.countryCode, p.stateCode)}
                  style={[styles.chip, { backgroundColor: active ? colors.primary : colors.surfaceAlt }]}
                >
                  <Text style={{ color: active ? '#FFF' : colors.text, fontSize: 11.5, fontWeight: '700' }}>
                    {p.stateName}, {p.countryCode} ({p.taxRegime} {p.taxRatePct}%)
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        <SectionTitle title={t('language')} />
        <Card>
          <LanguageDropdown />
        </Card>

        <SectionTitle title={t('theme')} />
        <Card>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => (
              <Button
                key={m}
                title={m.toUpperCase()}
                small
                variant={themeMode === m ? 'accent' : 'outline'}
                onPress={() => setThemeMode(m)}
                style={{ flex: 1 }}
              />
            ))}
          </View>
        </Card>

        <SectionTitle title="System & Firebase Diagnostics" />
        <Card>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>Storage Engine: {mmkvStorage.engine}</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 3 }}>
            Push / FCM Mode: {pushInfo?.mode || 'Initializing'} ({pushInfo?.granted ? 'Granted' : 'Dev Token'})
          </Text>
          <Input label="Backend API URL" value={apiUrlInput} onChangeText={setApiUrlInput} autoCapitalize="none" containerStyle={{ marginTop: 10 }} />
          <Button title={t('save_changes')} variant="accent" loading={saving} onPress={handleSave} icon="save-outline" />
          <Button title={t('drawer_logout')} variant="danger" onPress={signOut} icon="log-out-outline" style={{ marginTop: 10 }} />
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  chip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999 },
});
