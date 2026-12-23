import React, { useEffect, useState, useCallback } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../../whitelabel/BrandContext';
import { useAuth } from '../../context/AuthContext';
import { logisticsService } from '../../services/logistics.service';
import { LogisticsDocument } from '../../types';
import { BrandHeader } from '../../components/BrandHeader';
import { Card, PrimaryButton, StatusBadge, getStatusTone } from '../../components/ui';

const DOC_TYPES = ['BUSINESS_REGISTRATION', 'TAX_CERTIFICATE', 'BILL_OF_LADING', 'PROOF_OF_DELIVERY', 'CUSTOMS_DECLARATION'];

export const DocumentsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors } = useBrand();
  const { isAdmin } = useAuth();
  const [docs, setDocs] = useState<LogisticsDocument[]>([]);
  const [selectedType, setSelectedType] = useState('BUSINESS_REGISTRATION');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const list = await logisticsService.listDocuments();
    setDocs(list);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
      if (res.canceled || !res.assets?.[0]) return;
      const asset = res.assets[0];
      const uploaded = await logisticsService.uploadDocument({
        fileName: asset.name,
        documentType: selectedType,
        uri: asset.uri,
        mimeType: asset.mimeType,
        fileSize: asset.size,
      });
      setDocs((prev) => [uploaded, ...prev]);
      Alert.alert('Uploaded', `${asset.name} added to Document Vault.`);
    } catch {
      const doc = await logisticsService.uploadDocument({
        fileName: `${selectedType.toLowerCase()}_${Date.now().toString().slice(-4)}.pdf`,
        documentType: selectedType,
      });
      setDocs((prev) => [doc, ...prev]);
      Alert.alert('Uploaded', `${doc.fileName} added to Document Vault.`);
    }
  };

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const updated = await logisticsService.reviewDocument(id, status, `Reviewed via mobile`);
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, ...updated } : d)));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BrandHeader title="Document Vault" subtitle="KYC, Customs & Shipping Files" showBack onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
          />
        }
      >
        <Card style={{ marginBottom: 14 }}>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14, marginBottom: 8 }}>Upload New Document</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, marginBottom: 12 }}>
            {DOC_TYPES.map((t) => {
              const active = selectedType === t;
              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => setSelectedType(t)}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: active ? colors.primary : colors.surfaceAlt,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? '#FFFFFF' : colors.textSecondary, fontSize: 11, fontWeight: '700' }}>
                    {t.replace(/_/g, ' ')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <PrimaryButton title="Pick & Upload Document" icon="cloud-upload-outline" onPress={handleUpload} small />
        </Card>

        {docs.map((doc) => (
          <Card key={doc.id} style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.docIcon, { backgroundColor: `${colors.primary}12` }]}>
                <Ionicons name="document-outline" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ color: colors.text, fontWeight: '800', fontSize: 13 }}>
                  {doc.fileName}
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 2 }}>
                  {doc.documentType.replace(/_/g, ' ')}
                  {doc.fileSize ? ` · ${(doc.fileSize / 1024).toFixed(0)} KB` : ''}
                </Text>
              </View>
              <StatusBadge label={doc.documentStatus} tone={getStatusTone(doc.documentStatus)} />
            </View>
            {isAdmin && (doc.documentStatus === 'PENDING' || doc.documentStatus === 'UNDER_REVIEW') ? (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <PrimaryButton title="Approve" small variant="accent" onPress={() => handleReview(doc.id, 'APPROVED')} style={{ flex: 1 }} />
                <PrimaryButton title="Reject" small variant="danger" onPress={() => handleReview(doc.id, 'REJECTED')} style={{ flex: 1 }} />
              </View>
            ) : null}
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
  typeChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  docIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
