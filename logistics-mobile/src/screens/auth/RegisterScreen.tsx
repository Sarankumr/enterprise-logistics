import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBrand } from '../../whitelabel/BrandContext';
import { useAuth } from '../../context/AuthContext';
import { AppInput, Card, PrimaryButton } from '../../components/ui';
import { BrandHeader } from '../../components/BrandHeader';
import { UserRoleType } from '../../types';

const REGISTER_ROLES: { role: UserRoleType; label: string; desc: string }[] = [
  { role: 'VENDOR', label: 'Vendor / Carrier', desc: 'Fleet, dispatches, payouts & KYC onboarding' },
  { role: 'CUSTOMER', label: 'Customer / Shipper', desc: 'Book ocean, air & parcel shipments' },
  { role: 'SUPPLIER', label: 'Supplier', desc: 'Manage purchase orders & RFQs' },
];

export const RegisterScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { brand, colors } = useBrand();
  const { register } = useAuth();

  const [role, setRole] = useState<UserRoleType>('VENDOR');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || password.length < 6) {
      Alert.alert('Validation Error', 'Please complete name, email, and a password (min 6 chars).');
      return;
    }
    setLoading(true);
    const res = await register({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      password,
      phoneNumber: phoneNumber.trim() || undefined,
      companyName: companyName.trim() || undefined,
      role,
    });
    setLoading(false);
    if (!res.ok) {
      Alert.alert('Registration Failed', res.error || 'Please try again.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader title="Create Account" subtitle={`Join ${brand.appName}`} showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 10 }}>
            Select Account Type
          </Text>
          <View style={{ gap: 8, marginBottom: 16 }}>
            {REGISTER_ROLES.map((item) => {
              const selected = role === item.role;
              return (
                <TouchableOpacity
                  key={item.role}
                  onPress={() => setRole(item.role)}
                  style={[
                    styles.roleOption,
                    {
                      backgroundColor: selected ? `${colors.primary}12` : colors.surfaceAlt,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>{item.label}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>{item.desc}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.row}>
            <AppInput label="First Name" value={firstName} onChangeText={setFirstName} containerStyle={{ flex: 1 }} />
            <AppInput label="Last Name" value={lastName} onChangeText={setLastName} containerStyle={{ flex: 1 }} />
          </View>
          <AppInput
            label="Company Name"
            value={companyName}
            onChangeText={setCompanyName}
            placeholder={role === 'VENDOR' ? 'e.g. Pacific Carrier Lines' : 'Optional'}
          />
          <AppInput
            label="Work Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <AppInput label="Phone Number" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" />
          <AppInput label="Password" value={password} onChangeText={setPassword} secureTextEntry />

          <PrimaryButton
            title={role === 'VENDOR' ? 'Register & Start Vendor Onboarding' : 'Create Account'}
            onPress={handleSubmit}
            loading={loading}
            icon="checkmark-circle-outline"
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  row: { flexDirection: 'row', gap: 10 },
  roleOption: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
  },
});
