import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { APP_VARIANT } from '../config/appVariant';

const DRAWER_W = Math.min(Dimensions.get('window').width * 0.82, 320);

export const DrawerMenu: React.FC<{ navigate: (screen: string, params?: any) => void }> = ({ navigate }) => {
  const insets = useSafeAreaInsets();
  const { drawerOpen, setDrawerOpen, colors, user, countryCode, stateCode, t, signOut } = useApp();
  const tx = useRef(new Animated.Value(-DRAWER_W)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(tx, { toValue: drawerOpen ? 0 : -DRAWER_W, duration: 240, useNativeDriver: true }),
      Animated.timing(fade, { toValue: drawerOpen ? 1 : 0, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [drawerOpen, tx, fade]);

  if (!drawerOpen) return null;

  const go = (screen: string, params?: any) => {
    setDrawerOpen(false);
    navigate(screen, params);
  };

  const groups = [
    {
      title: 'SHIPPING & ORDERS',
      items: [
        { icon: 'home-outline' as const, label: 'Express Home', screen: 'MainTabs', params: { screen: 'HomeTab' } },
        { icon: 'archive-outline' as const, label: 'Pack & Ship Parcel', screen: 'MainTabs', params: { screen: 'BookTab' } },
        { icon: 'cube-outline' as const, label: 'My Orders & Tracking', screen: 'MainTabs', params: { screen: 'OrdersTab' } },
        { icon: 'card-outline' as const, label: 'Payments & GST Invoices', screen: 'Payments' },
      ],
    },
    {
      title: 'TOOLS & COMPLIANCE',
      items: [
        { icon: 'sparkles-outline' as const, label: 'AI Freight Concierge', screen: 'MainTabs', params: { screen: 'AiTab' } },
        { icon: 'notifications-outline' as const, label: 'Notifications', screen: 'Notifications' },
        { icon: 'shield-checkmark-outline' as const, label: 'KYC Verification', screen: 'Kyc', badge: user?.kycStatus },
        { icon: 'lock-open-outline' as const, label: 'Permissions Manager', screen: 'Permissions' },
        { icon: 'time-outline' as const, label: 'Activity History', screen: 'History' },
        { icon: 'bar-chart-outline' as const, label: 'Shipping Analytics', screen: 'Analytics' },
      ],
    },
    {
      title: 'ACCOUNT & SUPPORT',
      items: [
        { icon: 'settings-outline' as const, label: 'Account & Settings', screen: 'MainTabs', params: { screen: 'AccountTab' } },
        { icon: 'help-circle-outline' as const, label: t('drawer_faq'), screen: 'Faq' },
        { icon: 'headset-outline' as const, label: t('drawer_support'), screen: 'Support' },
        { icon: 'document-text-outline' as const, label: t('drawer_terms'), screen: 'Legal', params: { type: 'terms' } },
        { icon: 'lock-closed-outline' as const, label: t('drawer_privacy'), screen: 'Legal', params: { type: 'privacy' } },
        { icon: 'star-outline' as const, label: t('drawer_rate'), screen: 'RateApp' },
      ],
    },
  ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <TouchableWithoutFeedback onPress={() => setDrawerOpen(false)}>
        <Animated.View style={[styles.backdrop, { opacity: fade }]} />
      </TouchableWithoutFeedback>

      <Animated.View style={[styles.panel, { backgroundColor: colors.surface, width: DRAWER_W, transform: [{ translateX: tx }] }]}>
        <View style={[styles.profileHeader, { backgroundColor: colors.primary, paddingTop: insets.top + 16 }]}>
          <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
            <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 17 }}>{user?.avatarInitials || 'AM'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ color: '#FFF', fontWeight: '800', fontSize: 15.5 }}>
              {user ? `${user.firstName} ${user.lastName}` : APP_VARIANT.appName}
            </Text>
            <Text numberOfLines={1} style={{ color: 'rgba(255,255,255,0.72)', fontSize: 11.5 }}>
              {user?.email || 'Shipper'}
            </Text>
            <View style={styles.pill}>
              <Text style={{ color: '#93C5FD', fontSize: 10, fontWeight: '800' }}>
                {stateCode}, {countryCode} · {user?.kycStatus || 'READY'}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
          {groups.map((grp) => (
            <View key={grp.title} style={{ marginBottom: 8 }}>
              <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>{grp.title}</Text>
              {grp.items.map((item) => (
                <TouchableOpacity key={item.label} onPress={() => go(item.screen, (item as any).params)} style={styles.menuItem}>
                  <View style={[styles.iconBox, { backgroundColor: colors.surfaceAlt }]}>
                    <Ionicons name={item.icon} size={17} color={colors.primary} />
                  </View>
                  <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '600', flex: 1 }}>{item.label}</Text>
                  {(item as any).badge ? (
                    <Text style={{ color: colors.accent, fontSize: 9.5, fontWeight: '900' }}>
                      {String((item as any).badge).slice(0, 8)}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 14) }]}>
          <TouchableOpacity onPress={signOut} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={19} color={colors.error} />
            <Text style={{ color: colors.error, fontWeight: '800', fontSize: 14 }}>{t('drawer_logout')}</Text>
          </TouchableOpacity>
          <Text style={{ color: colors.textSecondary, fontSize: 10.5, marginTop: 6 }}>
            {APP_VARIANT.appName} v{APP_VARIANT.version}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(5,9,22,0.58)' },
  panel: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 20,
  },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 18 },
  avatar: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  pill: { marginTop: 5, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: 'rgba(37,99,235,0.28)', alignSelf: 'flex-start' },
  groupTitle: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8, paddingHorizontal: 18, marginBottom: 4, marginTop: 4 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8 },
  iconBox: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
