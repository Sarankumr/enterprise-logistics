import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { LANGUAGES } from '../i18n/translations';
import { Input } from './ui';

export const LanguageDropdown: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const insets = useSafeAreaInsets();
  const { colors, language, setLanguage, t } = useApp();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const slideY = useRef(new Animated.Value(360)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (open) {
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(slideY, { toValue: 0, friction: 8, tension: 65, useNativeDriver: true }),
      ]).start();
    } else {
      slideY.setValue(360);
      fade.setValue(0);
    }
  }, [open, slideY, fade]);

  const current = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const filtered = LANGUAGES.filter(
    (l) =>
      !search.trim() ||
      l.label.toLowerCase().includes(search.toLowerCase()) ||
      l.nativeLabel.toLowerCase().includes(search.toLowerCase()) ||
      l.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={() => setOpen(true)}
        style={[
          compact ? styles.compactTrigger : styles.trigger,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: compact ? 6 : 10, flex: compact ? undefined : 1 }}>
          <View
            style={[
              compact ? styles.compactCode : styles.codeBadge,
              { backgroundColor: `${colors.accent}20` },
            ]}
          >
            <Text style={{ color: colors.accent, fontWeight: '900', fontSize: compact ? 10 : 11 }}>
              {current.code.toUpperCase()}
            </Text>
          </View>
          {compact ? (
            <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '700' }}>{current.nativeLabel}</Text>
          ) : (
            <View>
              <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>{current.nativeLabel}</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>{current.label}</Text>
            </View>
          )}
        </View>
        <Ionicons name="chevron-down" size={compact ? 15 : 18} color={colors.textSecondary} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="none" onRequestClose={() => setOpen(false)}>
        <Animated.View style={[styles.backdrop, { opacity: fade }]}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <Animated.View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                paddingBottom: Math.max(insets.bottom, 20),
                transform: [{ translateY: slideY }],
              },
            ]}
          >
            <View style={styles.grabber} />
            <View style={styles.sheetHeader}>
              <Text style={{ color: colors.text, fontSize: 17.5, fontWeight: '900' }}>
                Select {t('language')}
              </Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close-circle" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Input
              placeholder="Search language (English, हिन्दी, தமிழ்...)"
              value={search}
              onChangeText={setSearch}
              containerStyle={{ marginBottom: 10 }}
            />

            <ScrollView style={{ maxHeight: 330 }}>
              {filtered.map((item) => {
                const selected = item.code === language;
                return (
                  <TouchableOpacity
                    key={item.code}
                    activeOpacity={0.78}
                    onPress={() => {
                      setLanguage(item.code);
                      setOpen(false);
                      setSearch('');
                    }}
                    style={[
                      styles.option,
                      {
                        backgroundColor: selected ? `${colors.accent}16` : 'transparent',
                        borderBottomColor: colors.border,
                      },
                    ]}
                  >
                    <View style={[styles.codeBadge, { backgroundColor: selected ? colors.accent : colors.surfaceAlt }]}>
                      <Text style={{ color: selected ? '#FFF' : colors.textSecondary, fontWeight: '900', fontSize: 11 }}>
                        {item.code.toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: selected ? '800' : '600' }}>
                        {item.nativeLabel}
                      </Text>
                      <Text style={{ color: colors.textSecondary, fontSize: 11.5 }}>{item.label}</Text>
                    </View>
                    {selected ? <Ionicons name="checkmark-circle" size={22} color={colors.accent} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Animated.View>
        </Animated.View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 13,
    borderWidth: 1,
  },
  compactTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  codeBadge: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  compactCode: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(2,6,23,0.55)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18 },
  grabber: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 12 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, paddingHorizontal: 8, borderRadius: 12, borderBottomWidth: 0.5 },
});
