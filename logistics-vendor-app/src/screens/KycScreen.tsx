import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { useApp } from '../providers/AppContext';
import { useKycActions, useKycRecords } from '../hooks/useActions';
import { APP_VARIANT } from '../config/appVariant';
import { AppHeader, Button, Card, Input, SectionTitle, StatusChip } from '../components/ui';

export const KycScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, countryCode, stateCode, user } = useApp();
  const kycQ = useKycRecords();
  const { submitKyc } = useKycActions();

  const [docType, setDocType] = useState(APP_VARIANT.kycDocTypes[0].code);
  const [docNumber, setDocNumber] = useState('');
  const [fileName, setFileName] = useState('');

  const handlePickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
      if (!res.canceled && res.assets?.[0]) {
        setFileName(res.assets[0].name);
      }
    } catch {
      setFileName(`${docType.toLowerCase()}_${Date.now().toString().slice(-4)}.pdf`);
    }
  };

  const handleSubmit = () => {
    if (!docNumber.trim()) {
      Alert.alert('Missing ID Number', 'Please enter your document/certificate number.');
      return;
    }
    submitKyc.mutate(
      {
        documentType: docType,
        documentNumber: docNumber.trim(),
        fileName: fileName || `${docType.toLowerCase()}.pdf`,
        countryCode,
        stateCode,
      },
      {
        onSuccess: () => {
          Alert.alert('KYC Submitted', 'Admin will review and notify you via Firebase push notification.');
          setDocNumber('');
          setFileName('');
        },
        onError: (e: any) => Alert.alert('Error', e?.message || 'Submission failed'),
      }
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="KYC Verification" subtitle={`Status: ${user?.kycStatus || 'PENDING'}`} showBack onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15, marginBottom: 8 }}>Submit KYC Document</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, marginBottom: 12 }}>
            {APP_VARIANT.kycDocTypes.map((d) => (
              <TouchableOpacity
                key={d.code}
                onPress={() => setDocType(d.code)}
                style={[styles.chip, { backgroundColor: docType === d.code ? colors.primary : colors.surfaceAlt }]}
              >
                <Text style={{ color: docType === d.code ? '#FFF' : colors.text, fontSize: 11.5, fontWeight: '700' }}>{d.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Input label="Document / GST / License Number" value={docNumber} onChangeText={setDocNumber} placeholder="e.g. 33AABCM1234F1Z5" />
          <Button
            title={fileName ? `Selected: ${fileName}` : 'Attach Document (PDF / Image)'}
            variant="outline"
            icon="cloud-upload-outline"
            small
            onPress={handlePickFile}
            style={{ marginBottom: 12 }}
          />
          <Button title="Submit for Admin Verification" variant="accent" icon="shield-checkmark-outline" loading={submitKyc.isPending} onPress={handleSubmit} />
        </Card>

        <SectionTitle title="Submitted Documents" />
        {(kycQ.data || []).map((k: any) => (
          <Card key={k.id} style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13.5 }}>
                {k.documentType.replace(/_/g, ' ')}
              </Text>
              <StatusChip label={k.status} />
            </View>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>
              #{k.documentNumber} · {k.fileName}
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 2 }}>
              Region: {k.stateCode}, {k.countryCode}
            </Text>
            {k.reviewNotes ? (
              <Text style={{ color: colors.info, fontSize: 11.5, marginTop: 5 }}>Admin: {k.reviewNotes}</Text>
            ) : null}
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
});
