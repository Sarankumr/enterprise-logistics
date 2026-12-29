import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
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

const DRAWER_W = Math.min(Dimensions.get('window').width * 0.76, 290);

export const DrawerMenu: React.FC<{ navigate: (screen: string, params?: any) => void }> = ({ navigate }) => {
  const insets = useSafeAreaInsets();
  const { drawerOpen, setDrawerOpen, colors, user, countryCode, stateCode, t, signOut } = useApp();
  const tx = useRef(new Animated.Value(-DRAWER_W)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(tx, { toValue: drawerOpen ? 0 : -DRAWER_W, duration: 220, useNativeDriver: true }),
      Animated.timing(fade, { toValue: drawerOpen ? 1 : 0, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [drawerOpen, tx, fade]);

  if (!drawerOpen) return null;

  const go = (screen: string, params?: any) => {
    setDrawerOpen(false);
    navigate(screen, params);
  };

  // Minimal essential sidebar items only — full controls live in Account & Settings
  const essentialItems = [
    { icon: 'grid-outline' as const, label: 'Overview', screen: 'MainTabs', params: { screen: 'HomeTab' } },
    { icon: 'cube-outline' as const, label: 'Dispatches', screen: 'MainTabs', params: { screen: 'OrdersTab' } },
    { icon: 'analytics-outline' as const, label: 'Earnings & Analytics', screen: 'MainTabs', params: { screen: 'AnalyticsTab' } },
    { icon: 'pricetag-outline' as const, label: 'Product & HSN Tax', screen: 'HsnTax' },
    { icon: 'shield-checkmark-outline' as const, label: 'KYC Status', screen: 'Kyc', badge: user?.kycStatus },
    { icon: 'notifications-outline' as const, label: 'Inbox', screen: 'MainTabs', params: { screen: 'AlertsTab' } },
    { icon: 'headset-outline' as const, label: 'Help & Support', screen: 'Support' },
    { icon: 'settings-outline' as const, label: 'Account & Settings', screen: 'MainTabs', params: { screen: 'AccountTab' } },
  ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <TouchableWithoutFeedback onPress={() => setDrawerOpen(false)}>
        <Animated.View style={[styles.backdrop, { opacity: fade }]} />
      </TouchableWithoutFeedback>

      <Animated.View style={[styles.panel, { backgroundColor: colors.surface, width: DRAWER_W, transform: [{ translateX: tx }] }]}>
        {/* Minimal User Header */}
        <View style={[styles.profileHeader, { borderBottomColor: colors.border, paddingTop: insets.top + 18 }]}>
          <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
            <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 16 }}>
              {user?.avatarInitials || 'VR'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ color: colors.text, fontWeight: '800', fontSize: 15.5 }}>
              {user ? `${user.firstName} ${user.lastName}` : APP_VARIANT.appName}
            </Text>
            <Text numberOfLines={1} style={{ color: colors.textSecondary, fontSize: 12 }}>
              {user?.companyName || user?.email}
            </Text>
            <Text style={{ color: colors.accent, fontSize: 10.5, fontWeight: '800', marginTop: 2 }}>
              {stateCode}, {countryCode} · {user?.kycStatus || 'ACTIVE'}
            </Text>
          </View>
        </View>

        <View style={{ flex: 1, paddingVertical: 12 }}>
          {essentialItems.map((item) => (
            <TouchableOpacity key={item.label} onPress={() => go(item.screen, item.params)} style={styles.menuItem}>
              <Ionicons name={item.icon} size={20} color={colors.textSecondary} />
              <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '600', flex: 1 }}>{item.label}</Text>
              {item.badge ? (
                <Text style={{ color: colors.accent, fontSize: 10, fontWeight: '800' }}>{item.badge.slice(0, 8)}</Text>
              ) : null}
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.footer, { borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 16) }]}>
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
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(2,6,23,0.45)' },
  panel: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 18,
  },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingBottom: 16, borderBottomWidth: 1 },
  avatar: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 13 },
  footer: { paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
