import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../whitelabel/BrandContext';
import { useAuth } from '../context/AuthContext';
import { ROLE_META } from '../types';

export const BrandHeader: React.FC<{ title?: string; subtitle?: string; showBack?: boolean; onBack?: () => void }> = ({
  title,
  subtitle,
  showBack,
  onBack,
}) => {
  const { brand, colors, isDark, toggleThemeMode } = useBrand();
  const { primaryRole, isDemo } = useAuth();

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      <View style={styles.row}>
        <View style={styles.left}>
          {showBack && onBack ? (
            <TouchableOpacity onPress={onBack} style={styles.iconBtn}>
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <View style={[styles.logoBox, { backgroundColor: colors.accent }]}>
              <Text style={{ color: colors.accentText, fontWeight: '900', fontSize: 13 }}>{brand.logoInitials}</Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.title}>
              {title || brand.appName}
            </Text>
            <Text numberOfLines={1} style={styles.subtitle}>
              {subtitle || `${ROLE_META[primaryRole].label}${isDemo ? ' · Demo Mode' : ''}`}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={toggleThemeMode} style={styles.iconBtn}>
          <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={19} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 14,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  logoBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
