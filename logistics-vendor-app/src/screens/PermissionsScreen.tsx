import React, { useEffect, useState, useCallback } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import {
  checkAllPermissions,
  openAppSystemSettings,
  PermissionEntry,
  requestPermissionById,
} from '../services/permissions';
import { AppHeader, Button, Card, SectionTitle, StatusChip } from '../components/ui';

export const PermissionsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useApp();
  const [perms, setPerms] = useState<PermissionEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await checkAllPermissions();
    setPerms(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleRequest = async (id: PermissionEntry['id']) => {
    await requestPermissionById(id);
    await load();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="Permissions Manager"
        subtitle="Notifications, GPS, Camera & Storage"
        showBack
        onBack={() => navigation.goBack()}
        rightIcon="refresh-outline"
        onRightPress={() => { void load(); }}
      />

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 + insets.bottom }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => { void load(); }} />}
      >
        <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={[styles.shieldIcon, { backgroundColor: 'rgba(16,185,129,0.2)' }]}>
              <Ionicons name="shield-checkmark-outline" size={26} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>Device Access Control</Text>
              <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 }}>
                Manage runtime permissions required for smooth carrier dispatch & proof of delivery.
              </Text>
            </View>
          </View>
        </Card>

        <SectionTitle title="App Permissions" subtitle="Tap Allow or open OS settings if denied" />

        <View style={{ gap: 10 }}>
          {perms.map((p) => {
            const isOk = p.status === 'GRANTED' || p.status === 'ONLINE' || p.status === 'AVAILABLE';
            return (
              <Card key={p.id}>
                <View style={styles.rowTop}>
                  <View style={[styles.permIcon, { backgroundColor: colors.surfaceAlt }]}>
                    <Ionicons name={p.icon as any} size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>{p.title}</Text>
                      {p.required ? (
                        <Text style={{ color: colors.warning, fontSize: 10, fontWeight: '800' }}>REQ</Text>
                      ) : null}
                    </View>
                    <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>{p.description}</Text>
                  </View>
                  <StatusChip label={p.status} />
                </View>

                <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                  {p.canRequest && !isOk ? (
                    <Button
                      title="Allow Permission"
                      small
                      variant="accent"
                      icon="checkmark-circle-outline"
                      onPress={() => { void handleRequest(p.id); }}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  {p.status === 'DENIED' ? (
                    <Button
                      title="Open OS Settings"
                      small
                      variant="outline"
                      icon="settings-outline"
                      onPress={openAppSystemSettings}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                </View>
              </Card>
            );
          })}
        </View>

        <Button
          title="Open System App Settings"
          variant="outline"
          icon="open-outline"
          onPress={openAppSystemSettings}
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  shieldIcon: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  permIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
