import React, { useRef, useState } from 'react';
import { Animated, Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { APP_VARIANT } from '../config/appVariant';
import { useApp } from '../providers/AppContext';
import { Button } from '../components/ui';

const { width } = Dimensions.get('window');

export const WelcomeScreen: React.FC = () => {
  const { colors, completeOnboarding, t } = useApp();
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const slides = APP_VARIANT.welcomeSlides;

  const handleNext = () => {
    if (index < slides.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
      setIndex(index + 1);
    } else {
      completeOnboarding();
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.primary }]}>
      <View style={styles.topRow}>
        <View style={[styles.badge, { backgroundColor: 'rgba(255,255,255,0.14)' }]}>
          <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800' }}>{APP_VARIANT.badgeText}</Text>
        </View>
        <TouchableOpacity onPress={completeOnboarding}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontWeight: '700', fontSize: 14 }}>{t('welcome_skip')}</Text>
        </TouchableOpacity>
      </View>

      <Animated.FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(item) => item.title}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.accent }]}>
              <Ionicons name={item.icon as any} size={58} color={colors.accentText} />
            </View>
            <Text style={[styles.slideBadge, { color: colors.accent }]}>{item.badge}</Text>
            <Text style={styles.slideTitle}>{item.title}</Text>
            <Text style={styles.slideSub}>{item.subtitle}</Text>
          </View>
        )}
      />

      <View style={styles.bottom}>
        <View style={styles.dots}>
          {slides.map((_, i) => {
            const w = scrollX.interpolate({
              inputRange: [(i - 1) * width, i * width, (i + 1) * width],
              outputRange: [8, 26, 8],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={i}
                style={{ height: 8, width: w, borderRadius: 4, backgroundColor: i === index ? colors.accent : 'rgba(255,255,255,0.3)' }}
              />
            );
          })}
        </View>

        <Button
          title={index === slides.length - 1 ? t('welcome_start') : t('welcome_next')}
          variant="accent"
          icon={index === slides.length - 1 ? 'rocket-outline' : 'arrow-forward'}
          onPress={handleNext}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  iconCircle: { width: 128, height: 128, borderRadius: 38, alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  slideBadge: { fontSize: 11, fontWeight: '900', letterSpacing: 1.2, marginBottom: 10 },
  slideTitle: { color: '#FFF', fontSize: 28, fontWeight: '900', textAlign: 'center' },
  slideSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14.5, lineHeight: 22, textAlign: 'center', marginTop: 12 },
  bottom: { padding: 24, gap: 20 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
});
