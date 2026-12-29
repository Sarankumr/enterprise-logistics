import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { APP_VARIANT } from '../config/appVariant';

export const AppHeader: React.FC<{
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  showMenu?: boolean;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
}> = ({ title, subtitle, showBack, onBack, showMenu = true, rightIcon, onRightPress }) => {
  const insets = useSafeAreaInsets();
  const { colors, setDrawerOpen, countryCode, stateCode, isDark, setThemeMode } = useApp();

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.surface,
          paddingTop: insets.top + 8,
          borderBottomColor: colors.border,
          borderBottomWidth: 1,
        },
      ]}
    >
      <View style={styles.headerRow}>
        {showBack && onBack ? (
          <TouchableOpacity onPress={onBack} style={[styles.iconBtn, { backgroundColor: colors.surfaceAlt }]}>
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </TouchableOpacity>
        ) : showMenu ? (
          <TouchableOpacity onPress={() => setDrawerOpen(true)} style={[styles.iconBtn, { backgroundColor: colors.surfaceAlt }]}>
            <Ionicons name="menu-outline" size={21} color={colors.text} />
          </TouchableOpacity>
        ) : null}

        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent }} />
            <Text numberOfLines={1} style={[styles.headerTitle, { color: colors.text }]}>
              {title || APP_VARIANT.appName}
            </Text>
          </View>
          <Text numberOfLines={1} style={[styles.headerSub, { color: colors.textSecondary }]}>
            {subtitle || `${stateCode}, ${countryCode} · Carrier Portal`}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onRightPress || (() => setThemeMode(isDark ? 'light' : 'dark'))}
          style={[styles.iconBtn, { backgroundColor: colors.surfaceAlt }]}
        >
          <Ionicons name={rightIcon || (isDark ? 'sunny-outline' : 'moon-outline')} size={18} color={colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const Card: React.FC<{ children: React.ReactNode; style?: StyleProp<ViewStyle>; flat?: boolean }> = ({
  children,
  style,
  flat = false,
}) => {
  const { colors, isDark } = useApp();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: 18,
          borderWidth: 1,
          borderColor: colors.border,
          padding: 16,
          shadowColor: '#0F172A',
          shadowOpacity: flat || isDark ? 0 : 0.04,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 2 },
          elevation: flat || isDark ? 0 : 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

export const Button: React.FC<{
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'accent' | 'outline' | 'danger' | 'soft' | 'glass';
  icon?: keyof typeof Ionicons.glyphMap;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}> = ({ title, onPress, loading, disabled, variant = 'primary', icon, small, style }) => {
  const { colors } = useApp();
  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'accent'
        ? colors.accent
        : variant === 'danger'
          ? colors.error
          : variant === 'soft'
            ? colors.surfaceAlt
            : variant === 'glass'
              ? 'rgba(255,255,255,0.16)'
              : 'transparent';
  const fg =
    variant === 'accent'
      ? colors.accentText
      : variant === 'outline' || variant === 'soft'
        ? colors.text
        : '#FFFFFF';
  const borderCol =
    variant === 'outline'
      ? colors.border
      : variant === 'glass'
        ? 'rgba(255,255,255,0.30)'
        : 'transparent';

  const scale = useRef(new Animated.Value(1)).current;
  const pressIn = () =>
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 50, bounciness: 4 }).start();
  const pressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }).start();

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      onPressIn={pressIn}
      onPressOut={pressOut}
      style={style}
    >
      <Animated.View
        style={{
          backgroundColor: bg,
          borderColor: borderCol,
          borderWidth: variant === 'outline' || variant === 'glass' ? 1 : 0,
          borderRadius: small ? 11 : 14,
          paddingVertical: small ? 9 : 13,
          paddingHorizontal: small ? 13 : 18,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 7,
          opacity: disabled ? 0.5 : 1,
          transform: [{ scale }],
        }}
      >
        {loading ? (
          <ActivityIndicator size="small" color={fg} />
        ) : (
          <>
            {icon ? <Ionicons name={icon} size={small ? 15 : 18} color={fg} /> : null}
            <Text style={{ color: fg, fontWeight: '700', fontSize: small ? 12.5 : 14.5 }}>{title}</Text>
          </>
        )}
      </Animated.View>
    </Pressable>
  );
};

export const Input: React.FC<TextInputProps & { label?: string; containerStyle?: StyleProp<ViewStyle> }> = ({
  label,
  containerStyle,
  style,
  ...rest
}) => {
  const { colors } = useApp();
  return (
    <View style={[{ marginBottom: 12 }, containerStyle]}>
      {label ? (
        <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', marginBottom: 6 }}>{label}</Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textSecondary}
        style={[
          {
            backgroundColor: colors.surfaceAlt,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 13,
            paddingHorizontal: 14,
            paddingVertical: 11,
            color: colors.text,
            fontSize: 14,
          },
          style,
        ]}
        {...rest}
      />
    </View>
  );
};

export const StatusChip: React.FC<{ label: string; tone?: 'success' | 'warning' | 'error' | 'info' | 'neutral' }> = ({
  label,
  tone,
}) => {
  const { colors } = useApp();
  const resolved = tone || getTone(label);
  const map = {
    success: { bg: `${colors.success}1C`, fg: colors.success },
    warning: { bg: `${colors.warning}20`, fg: '#B45309' },
    error: { bg: `${colors.error}1C`, fg: colors.error },
    info: { bg: `${colors.info}1C`, fg: colors.info },
    neutral: { bg: colors.surfaceAlt, fg: colors.textSecondary },
  }[resolved];
  return (
    <View
      style={{
        backgroundColor: map.bg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
      }}
    >
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: map.fg }} />
      <Text style={{ color: map.fg, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.2 }}>
        {label.replace(/_/g, ' ')}
      </Text>
    </View>
  );
};

export function getTone(status?: string): 'success' | 'warning' | 'error' | 'info' | 'neutral' {
  const s = (status || '').toUpperCase();
  if (['APPROVED', 'DELIVERED', 'COMPLETED', 'RESOLVED', 'PAID', 'SETTLED', 'GRANTED', 'ONLINE'].some((k) => s.includes(k))) return 'success';
  if (['PENDING', 'UNDER_REVIEW', 'PACKAGING', 'PROCESSING', 'OPEN', 'DISPUTED', 'REQUESTED', 'UNDETERMINED'].some((k) => s.includes(k))) return 'warning';
  if (['REJECTED', 'FAILED', 'CANCELLED', 'DENIED', 'OFFLINE'].some((k) => s.includes(k))) return 'error';
  if (['IN_TRANSIT', 'ACCEPTED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'CONFIRMED', 'CUSTOMS', 'AVAILABLE'].some((k) => s.includes(k))) return 'info';
  return 'neutral';
}

export const SectionTitle: React.FC<{ title: string; subtitle?: string; action?: string; onAction?: () => void }> = ({
  title,
  subtitle,
  action,
  onAction,
}) => {
  const { colors } = useApp();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 18, marginBottom: 10 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', letterSpacing: -0.2 }}>{title}</Text>
        {subtitle ? <Text style={{ color: colors.textSecondary, fontSize: 11.5, marginTop: 1 }}>{subtitle}</Text> : null}
      </View>
      {action && onAction ? (
        <TouchableOpacity onPress={onAction} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={{ color: colors.accent, fontSize: 12.5, fontWeight: '800' }}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17.5, fontWeight: '800', letterSpacing: -0.3 },
  headerSub: { fontSize: 11.5, fontWeight: '500', marginTop: 1 },
});
