import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { useAuth } from '../../context/AuthContext';
import { vendorService } from '../../services/vendor.service';
import { logisticsService } from '../../services/logistics.service';
import { BrandHeader } from '../../components/BrandHeader';
import { AppInput, Card, PrimaryButton, ProgressBar, StatusBadge, getStatusTone } from '../../components/ui';

const STEPS = ['Company', 'Banking', 'Address', 'KYC Docs', 'Review'];
const REQUIRED_DOCS = [
  { type: 'BUSINESS_REGISTRATION', label: 'Business Registration Certificate' },
  { type: 'TAX_CERTIFICATE', label: 'Tax / GST / W-9 Certificate' },
  { type: 'IDENTITY_PROOF', label: 'Authorized Signatory ID Proof' },
];

export const VendorOnboardingScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { colors } = useBrand();
  const { user } = useAuth();
  const vendorId = route?.params?.vendorId || user?.vendorId || 'vnd-demo-1';

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('PENDING_ONBOARDING');
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    companyName: '',
    tradeName: '',
    businessRegistrationNumber: '',
    taxIdentificationNumber: '',
    vatGstNumber: '',
    industry: '',
    website: '',
    contactEmail: '',
    contactPhone: '',
    bankName: '',
    bankAccountNumber: '',
    bankRoutingNumber: '',
    swiftBicCode: '',
    billingAddress: '',
    city: '',
    stateProvince: '',
    countryCode: 'US',
    postalCode: '',
  });

  useEffect(() => {
    (async () => {
      const v = await vendorService.getVendorById(vendorId);
      if (v) {
        setStatus(v.status);
        setForm({
          companyName: v.companyName || '',
          tradeName: v.tradeName || '',
          businessRegistrationNumber: v.businessRegistrationNumber || '',
          taxIdentificationNumber: v.taxIdentificationNumber || '',
          vatGstNumber: v.vatGstNumber || '',
          industry: v.industry || '',
          website: v.website || '',
          contactEmail: v.contactEmail || '',
          contactPhone: v.contactPhone || '',
          bankName: v.bankName || '',
          bankAccountNumber: v.bankAccountNumber || '',
          bankRoutingNumber: v.bankRoutingNumber || '',
          swiftBicCode: v.swiftBicCode || '',
          billingAddress: v.billingAddress || '',
          city: v.city || '',
          stateProvince: v.stateProvince || '',
          countryCode: v.countryCode || 'US',
          postalCode: v.postalCode || '',
        });
      }
    })();
  }, [vendorId]);

  const setField = (k: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [k]: value }));

  const handlePickDocument = async (docType: string) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      await logisticsService.uploadDocument({
        fileName: asset.name,
        documentType: docType,
        uri: asset.uri,
        mimeType: asset.mimeType,
        fileSize: asset.size,
      });
      setUploadedDocs((prev) => ({ ...prev, [docType]: asset.name }));
      Alert.alert('Uploaded', `${asset.name} submitted for compliance review.`);
    } catch {
      const fallbackName = `${docType.toLowerCase()}_upload.pdf`;
      await logisticsService.uploadDocument({ fileName: fallbackName, documentType: docType });
      setUploadedDocs((prev) => ({ ...prev, [docType]: fallbackName }));
      Alert.alert('Uploaded (Simulated)', `${fallbackName} queued for review.`);
    }
  };

  const handleSubmit = async () => {
    if (!form.companyName.trim()) {
      Alert.alert('Required Field', 'Company Name is required.');
      setStep(0);
      return;
    }
    setSaving(true);
    try {
      const updated = await vendorService.updateProfile(vendorId, form);
      setStatus(updated.status);
      Alert.alert(
        'Vendor Dossier Submitted',
        `Your profile status is now "${updated.status.replace(/_/g, ' ')}". An admin will review and approve your onboarding.`,
        [{ text: 'Back to Vendor Hub', onPress: () => navigation.goBack() }]
      );
    } catch (err: any) {
      Alert.alert('Submission Failed', err?.message || 'Could not update vendor profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader
        title="Vendor Onboarding"
        subtitle={`Step ${step + 1} of ${STEPS.length} · ${STEPS[step]}`}
        showBack
        onBack={() => navigation.goBack()}
      />

      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <ProgressBar progress={(step + 1) / STEPS.length} color={colors.accent} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stepTabs}>
          {STEPS.map((label, idx) => {
            const active = idx === step;
            const done = idx < step;
            return (
              <TouchableOpacity
                key={label}
                onPress={() => setStep(idx)}
                style={[
                  styles.stepPill,
                  {
                    backgroundColor: active ? colors.primary : done ? `${colors.success}20` : colors.surface,
                    borderColor: active ? colors.primary : done ? colors.success : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? '#FFFFFF' : done ? colors.success : colors.textSecondary,
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {idx + 1}. {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {step === 0 ? (
          <Card>
            <View style={styles.cardHeader}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>Company & Legal Details</Text>
              <StatusBadge label={status} tone={getStatusTone(status)} />
            </View>
            <AppInput label="Company Name *" value={form.companyName} onChangeText={(v) => setField('companyName', v)} />
            <AppInput label="Trade / Brand Name" value={form.tradeName} onChangeText={(v) => setField('tradeName', v)} />
            <AppInput
              label="Business Registration #"
              value={form.businessRegistrationNumber}
              onChangeText={(v) => setField('businessRegistrationNumber', v)}
            />
            <AppInput
              label="Tax ID / EIN"
              value={form.taxIdentificationNumber}
              onChangeText={(v) => setField('taxIdentificationNumber', v)}
            />
            <AppInput label="VAT / GST Number" value={form.vatGstNumber} onChangeText={(v) => setField('vatGstNumber', v)} />
            <AppInput label="Industry / Specialty" value={form.industry} onChangeText={(v) => setField('industry', v)} />
            <AppInput label="Contact Email" value={form.contactEmail} onChangeText={(v) => setField('contactEmail', v)} autoCapitalize="none" />
            <AppInput label="Contact Phone" value={form.contactPhone} onChangeText={(v) => setField('contactPhone', v)} />
            <AppInput label="Website" value={form.website} onChangeText={(v) => setField('website', v)} autoCapitalize="none" />
          </Card>
        ) : null}

        {step === 1 ? (
          <Card>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 12 }}>
              Banking & Settlement Account
            </Text>
            <AppInput label="Bank Name" value={form.bankName} onChangeText={(v) => setField('bankName', v)} />
            <AppInput
              label="Account Number / IBAN"
              value={form.bankAccountNumber}
              onChangeText={(v) => setField('bankAccountNumber', v)}
            />
            <AppInput
              label="Routing / Sort Code"
              value={form.bankRoutingNumber}
              onChangeText={(v) => setField('bankRoutingNumber', v)}
            />
            <AppInput
              label="SWIFT / BIC Code"
              value={form.swiftBicCode}
              onChangeText={(v) => setField('swiftBicCode', v)}
              autoCapitalize="characters"
            />
          </Card>
        ) : null}

        {step === 2 ? (
          <Card>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 12 }}>
              Registered Billing Address
            </Text>
            <AppInput label="Street Address" value={form.billingAddress} onChangeText={(v) => setField('billingAddress', v)} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <AppInput label="City" value={form.city} onChangeText={(v) => setField('city', v)} containerStyle={{ flex: 1 }} />
              <AppInput label="State / Province" value={form.stateProvince} onChangeText={(v) => setField('stateProvince', v)} containerStyle={{ flex: 1 }} />
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <AppInput label="Country Code" value={form.countryCode} onChangeText={(v) => setField('countryCode', v)} containerStyle={{ flex: 1 }} autoCapitalize="characters" />
              <AppInput label="Postal Code" value={form.postalCode} onChangeText={(v) => setField('postalCode', v)} containerStyle={{ flex: 1 }} />
            </View>
          </Card>
        ) : null}

        {step === 3 ? (
          <Card>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 4 }}>
              Compliance & KYC Documents
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 14 }}>
              Upload PDF or image scans for admin verification (`POST /documents/upload`).
            </Text>
            <View style={{ gap: 10 }}>
              {REQUIRED_DOCS.map((doc) => {
                const fileName = uploadedDocs[doc.type];
                return (
                  <View
                    key={doc.type}
                    style={[
                      styles.docBox,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: fileName ? colors.success : colors.border,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{doc.label}</Text>
                      <Text style={{ color: fileName ? colors.success : colors.textSecondary, fontSize: 12, marginTop: 2 }}>
                        {fileName ? `Uploaded: ${fileName}` : 'Not uploaded yet'}
                      </Text>
                    </View>
                    <PrimaryButton
                      title={fileName ? 'Replace' : 'Upload'}
                      small
                      variant={fileName ? 'outline' : 'primary'}
                      icon={fileName ? 'checkmark-outline' : 'cloud-upload-outline'}
                      onPress={() => handlePickDocument(doc.type)}
                    />
                  </View>
                );
              })}
            </View>
          </Card>
        ) : null}

        {step === 4 ? (
          <Card>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 10 }}>
              Review & Submit Dossier
            </Text>
            <SummaryRow label="Company" value={form.companyName || '—'} />
            <SummaryRow label="Reg #" value={form.businessRegistrationNumber || '—'} />
            <SummaryRow label="Tax / EIN" value={form.taxIdentificationNumber || '—'} />
            <SummaryRow label="Bank" value={form.bankName || '—'} />
            <SummaryRow label="Account" value={form.bankAccountNumber ? `••••${form.bankAccountNumber.slice(-4)}` : '—'} />
            <SummaryRow label="Location" value={`${form.city || '—'}, ${form.countryCode || '—'}`} />
            <SummaryRow label="KYC Docs Uploaded" value={`${Object.keys(uploadedDocs).length} / ${REQUIRED_DOCS.length}`} />
            <View style={[styles.notice, { backgroundColor: `${colors.info}15`, borderColor: `${colors.info}40` }]}>
              <Ionicons name="information-circle-outline" size={18} color={colors.info} />
              <Text style={{ color: colors.text, fontSize: 12, flex: 1 }}>
                Submitting triggers Workflow 1 compliance review (`PUT /vendors/:id`). Admins will approve or request resubmission.
              </Text>
            </View>
          </Card>
        ) : null}

        <View style={styles.navButtons}>
          {step > 0 ? (
            <PrimaryButton
              title="Back"
              variant="outline"
              onPress={() => setStep((s) => s - 1)}
              style={{ flex: 1 }}
            />
          ) : null}
          {step < STEPS.length - 1 ? (
            <PrimaryButton
              title="Next Step"
              onPress={() => setStep((s) => s + 1)}
              icon="arrow-forward"
              style={{ flex: 1 }}
            />
          ) : (
            <PrimaryButton
              title="Submit for Approval"
              variant="accent"
              loading={saving}
              onPress={handleSubmit}
              icon="send-outline"
              style={{ flex: 1 }}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const SummaryRow: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const { colors } = useBrand();
  return (
    <View style={[styles.summaryRow, { borderBottomColor: colors.border }]}>
      <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  stepTabs: { gap: 8, paddingVertical: 10 },
  stepPill: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  docBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  notice: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 14,
  },
  navButtons: { flexDirection: 'row', gap: 10, marginTop: 16 },
});
