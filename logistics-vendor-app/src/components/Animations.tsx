import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { APP_VARIANT } from '../config/appVariant';

/** Tactile spring-scale press wrapper for buttons, cards & action tiles */
export const AnimatedPressable: React.FC<{
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
}> = ({ children, onPress, disabled, scaleTo = 0.965, style }) => {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () => {
    Animated.spring(scale, {
      toValue: scaleTo,
      useNativeDriver: true,
      speed: 45,
      bounciness: 4,
    }).start();
  };

  const pressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 28,
      bounciness: 8,
    }).start();
  };

  return (
    <Pressable onPress={onPress} disabled={disabled} onPressIn={pressIn} onPressOut={pressOut}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
};

/** Smooth horizontal shimmer skeleton loader */
export const SkeletonCard: React.FC<{ height?: number; style?: StyleProp<ViewStyle> }> = ({ height = 88, style }) => {
  const { isDark } = useApp();
  const shimmer = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1150,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [shimmer]);

  const translateX = shimmer.interpolate({ inputRange: [-1, 1], outputRange: [-220, 220] });

  return (
    <View
      style={[
        {
          height,
          borderRadius: 16,
          backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
          overflow: 'hidden',
          marginBottom: 10,
        },
        style,
      ]}
    >
      <Animated.View
        style={{
          width: 140,
          height: '100%',
          backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.55)',
          transform: [{ translateX }, { skewX: '-18deg' }],
        }}
      />
    </View>
  );
};

/** Subtle fade-and-rise wrapper for screens & sections */
export const FadeInView: React.FC<{ children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle> }> = ({
  children,
  delay = 0,
  style,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 360, delay, useNativeDriver: true }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 8,
        tension: 65,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY, delay]);

  return <Animated.View style={[{ opacity, transform: [{ translateY }] }, style]}>{children}</Animated.View>;
};

/** Staggered entrance cascade for lists (orders, offers, FAQs, notifications) */
export const StaggerItem: React.FC<{ children: React.ReactNode; index: number; style?: StyleProp<ViewStyle> }> = ({
  children,
  index,
  style,
}) => {
  const delay = Math.min(index, 8) * 65;
  return (
    <FadeInView delay={delay} style={style}>
      {children}
    </FadeInView>
  );
};

/** Smoothly animated progress / bar chart fill (width %) */
export const AnimatedProgressBar: React.FC<{
  progress: number; // 0..1
  color?: string;
  height?: number;
  backgroundColor?: string;
}> = ({ progress, color, height = 7, backgroundColor }) => {
  const { colors } = useApp();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: Math.max(0, Math.min(1, progress)),
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress, anim]);

  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={{ height, backgroundColor: backgroundColor || colors.surfaceAlt, borderRadius: 99, overflow: 'hidden' }}>
      <Animated.View style={{ height, width, backgroundColor: color || colors.accent, borderRadius: 99 }} />
    </View>
  );
};

/** Smooth count-up animation for monetary & KPI metrics */
export const AnimatedCounter: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  style?: any;
}> = ({ value, prefix = '', suffix = '', decimals = 0, style }) => {
  const [display, setDisplay] = useState(0);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const id = anim.addListener(({ value: v }) => setDisplay(v));
    Animated.timing(anim, {
      toValue: Number(value) || 0,
      duration: 750,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => anim.removeListener(id);
  }, [value, anim]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString();

  return (
    <Text style={style}>
      {prefix}
      {formatted}
      {suffix}
    </Text>
  );
};

/** Live pulsing status dot (for active tracking / live sync) */
export const LivePulseDot: React.FC<{ color?: string; size?: number }> = ({ color, size = 8 }) => {
  const { colors } = useApp();
  const c = color || colors.success;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.75, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={{ width: size * 2, height: size * 2, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: c,
          opacity: 0.35,
          transform: [{ scale: pulse }],
        }}
      />
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c }} />
    </View>
  );
};

/** Branded Animated Launch Splash Overlay with pulse halo + spring badge */
export const AnimatedSplash: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const scale = useRef(new Animated.Value(0.65)).current;
  const halo = useRef(new Animated.Value(0.8)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(18)).current;
  const titleO = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 4.5, tension: 65, useNativeDriver: true }),
      Animated.timing(titleO, { toValue: 1, duration: 480, delay: 180, useNativeDriver: true }),
      Animated.spring(titleY, { toValue: 0, friction: 7, tension: 60, delay: 180, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(halo, { toValue: 1.35, duration: 700, useNativeDriver: true }),
        Animated.timing(halo, { toValue: 0.9, duration: 700, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1100, easing: Easing.linear, useNativeDriver: true })
    ).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fade, { toValue: 0, duration: 360, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1.18, duration: 360, useNativeDriver: true }),
      ]).start(() => onDone());
    }, 1250);
    return () => clearTimeout(timer);
  }, [scale, halo, fade, spin, titleY, titleO, onDone]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={[styles.splash, { backgroundColor: APP_VARIANT.light.primary, opacity: fade }]}>
      <View style={styles.splashLogoWrap}>
        <Animated.View
          style={[
            styles.splashHalo,
            { backgroundColor: APP_VARIANT.light.accent, transform: [{ scale: halo }] },
          ]}
        />
        <Animated.View
          style={[
            styles.splashBadge,
            { backgroundColor: APP_VARIANT.light.accent, transform: [{ scale }] },
          ]}
        >
          <Ionicons
            name={APP_VARIANT.appType === 'vendor' ? 'business-outline' : 'cube-outline'}
            size={46}
            color="#FFFFFF"
          />
        </Animated.View>
      </View>

      <Animated.View style={{ alignItems: 'center', opacity: titleO, transform: [{ translateY: titleY }] }}>
        <Text style={styles.splashTitle}>{APP_VARIANT.appName}</Text>
        <Text style={styles.splashSub}>{APP_VARIANT.tagline}</Text>
      </Animated.View>

      <Animated.View style={[styles.spinner, { borderTopColor: APP_VARIANT.light.accent, transform: [{ rotate }] }]} />
    </Animated.View>
  );
};

/** Pulsing 3-dot animated typing/loading indicator */
export const PulseDots: React.FC<{ color?: string }> = ({ color }) => {
  const { colors } = useApp();
  const c = color || colors.primary;
  const vals = [
    useRef(new Animated.Value(0.3)).current,
    useRef(new Animated.Value(0.3)).current,
    useRef(new Animated.Value(0.3)).current,
  ];

  useEffect(() => {
    const anims = vals.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 180),
          Animated.timing(v, { toValue: 1, duration: 320, useNativeDriver: true }),
          Animated.timing(v, { toValue: 0.3, duration: 320, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, []);

  return (
    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', paddingVertical: 6 }}>
      {vals.map((v, idx) => (
        <Animated.View key={idx} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c, opacity: v }} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  splash: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  splashLogoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  splashHalo: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 34,
    opacity: 0.22,
  },
  splashBadge: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashTitle: { color: '#FFFFFF', fontSize: 25, fontWeight: '900', letterSpacing: -0.3 },
  splashSub: { color: 'rgba(255,255,255,0.78)', fontSize: 13, marginTop: 6 },
  spinner: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.2)',
    marginTop: 28,
  },
});
