import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBrand } from '../whitelabel/BrandContext';

export const Card: React.FC<{ children: React.ReactNode; style?: StyleProp<ViewStyle>; padded?: boolean }> = ({
  children,
  style,
  padded = true,
}) => {
  const { colors, isDark } = useBrand();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: colors.border,
          padding: padded ? 16 : 0,
          shadowColor: isDark ? '#000' : '#0F172A',
          shadowOpacity: isDark ? 0.25 : 0.05,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: isDark ? 0 : 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

export const PrimaryButton: React.FC<{
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'accent' | 'outline' | 'danger' | 'ghost';
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}> = ({ title, onPress, loading, disabled, variant = 'primary', icon, style, small }) => {
  const { colors } = useBrand();
  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'accent'
        ? colors.accent
        : variant === 'danger'
          ? colors.error
          : 'transparent';
  const textColor =
    variant === 'primary' || variant === 'danger'
      ? '#FFFFFF'
      : variant === 'accent'
        ? colors.accentText
        : colors.primary;
  const borderColor = variant === 'outline' ? colors.border : 'transparent';

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderRadius: 12,
          paddingVertical: small ? 9 : 13,
          paddingHorizontal: small ? 12 : 18,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={small ? 15 : 18} color={textColor} /> : null}
          <Text style={{ color: textColor, fontWeight: '700', fontSize: small ? 13 : 15 }}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

export const AppInput: React.FC<
  TextInputProps & {
    label?: string;
    helperText?: string;
    containerStyle?: StyleProp<ViewStyle>;
  }
> = ({ label, helperText, containerStyle, style, ...rest }) => {
  const { colors } = useBrand();
  return (
    <View style={[{ marginBottom: 12 }, containerStyle]}>
      {label ? (
        <Text style={{ color: colors.text, fontWeight: '600', fontSize: 13, marginBottom: 6 }}>{label}</Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textSecondary}
        style={[
          {
            backgroundColor: colors.surfaceAlt,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 12,
            paddingHorizontal: 14,
            paddingVertical: 11,
            color: colors.text,
            fontSize: 14,
          },
          style,
        ]}
        {...rest}
      />
      {helperText ? (
        <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 4 }}>{helperText}</Text>
      ) : null}
    </View>
  );
};

export const StatusBadge: React.FC<{ label: string; tone?: 'success' | 'warning' | 'error' | 'info' | 'neutral' }> = ({
  label,
  tone = 'neutral',
}) => {
  const { colors } = useBrand();
  const map = {
    success: { bg: `${colors.success}20`, fg: colors.success },
    warning: { bg: `${colors.warning}22`, fg: colors.warning },
    error: { bg: `${colors.error}20`, fg: colors.error },
    info: { bg: `${colors.info}20`, fg: colors.info },
    neutral: { bg: colors.surfaceAlt, fg: colors.textSecondary },
  }[tone];

  return (
    <View style={{ backgroundColor: map.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' }}>
      <Text style={{ color: map.fg, fontSize: 11, fontWeight: '700', letterSpacing: 0.3 }}>
        {label.replace(/_/g, ' ')}
      </Text>
    </View>
  );
};

export function getStatusTone(status?: string): 'success' | 'warning' | 'error' | 'info' | 'neutral' {
  const s = (status || '').toUpperCase();
  if (['APPROVED', 'DELIVERED', 'ACTIVE', 'PAID', 'PROCESSED', 'COMPLETED', 'TEMP_OK'].some((k) => s.includes(k))) {
    return 'success';
  }
  if (['PENDING', 'UNDER_REVIEW', 'CUSTOMS', 'HOLD', 'READY', 'SCHEDULED', 'LOADING'].some((k) => s.includes(k))) {
    return 'warning';
  }
  if (['REJECTED', 'SUSPENDED', 'FAILED', 'CANCELLED', 'OVERDUE', 'EXPIRED'].some((k) => s.includes(k))) {
    return 'error';
  }
  if (['IN_TRANSIT', 'EN_ROUTE', 'DEPARTED', 'ASSIGNED', 'BOOKING', 'OUT_FOR_DELIVERY'].some((k) => s.includes(k))) {
    return 'info';
  }
  return 'neutral';
}

export const KpiCard: React.FC<{
  label: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  tint?: string;
  subtitle?: string;
}> = ({ label, value, icon, tint, subtitle }) => {
  const { colors } = useBrand();
  const iconColor = tint || colors.primary;
  return (
    <Card style={styles.kpiCard}>
      <View style={[styles.kpiIconWrap, { backgroundColor: `${iconColor}18` }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 10 }}>{value}</Text>
      <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600', marginTop: 2 }}>{label}</Text>
      {subtitle ? <Text style={{ color: colors.success, fontSize: 11, fontWeight: '600', marginTop: 4 }}>{subtitle}</Text> : null}
    </Card>
  );
};

export const SectionHeader: React.FC<{ title: string; actionLabel?: string; onAction?: () => void }> = ({
  title,
  actionLabel,
  onAction,
}) => {
  const { colors } = useBrand();
  return (
    <View style={styles.sectionHeader}>
      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{title}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction}>
          <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '700' }}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export const ProgressBar: React.FC<{ progress: number; color?: string }> = ({ progress, color }) => {
  const { colors } = useBrand();
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <View style={{ height: 8, backgroundColor: colors.surfaceAlt, borderRadius: 999, overflow: 'hidden' }}>
      <View style={{ height: '100%', width: `${clamped * 100}%`, backgroundColor: color || colors.accent, borderRadius: 999 }} />
    </View>
  );
};

export const EmptyState: React.FC<{ icon: keyof typeof Ionicons.glyphMap; title: string; subtitle: string }> = ({
  icon,
  title,
  subtitle,
}) => {
  const { colors } = useBrand();
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
      <Ionicons name={icon} size={36} color={colors.textSecondary} />
      <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15, marginTop: 10 }}>{title}</Text>
      <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4, textAlign: 'center' }}>{subtitle}</Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  kpiCard: {
    flex: 1,
    minWidth: '47%',
  },
  kpiIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 10,
  },
});
