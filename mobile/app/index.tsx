import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { COLORS } from '../src/theme/colors';
import { useAuthStore } from '../src/store/authStore';
import { t } from '../src/i18n/translations';

export default function SplashScreen() {
  const router = useRouter();
  const { user, language } = useAuthStore();
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(progressAnim, { toValue: 1, duration: 1600, useNativeDriver: false }),
    ]).start();

    const timer = setTimeout(() => {
      if (user) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/login');
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, [user, router, scaleAnim, opacityAnim, progressAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['10%', '100%'],
  });

  return (
    <LinearGradient colors={['#080817', '#140B34', '#080817']} style={styles.container}>
      <View style={styles.glowOrbTop} />
      <View style={styles.glowOrbBottom} />

      <Animated.View style={[styles.logoWrapper, { opacity: opacityAnim, transform: [{ scale: scaleAnim }] }]}>
        <Image source={require('../assets/splash-icon.png')} style={styles.logo} resizeMode="contain" />
      </Animated.View>

      <Animated.View style={{ opacity: opacityAnim, alignItems: 'center' }}>
        <Text style={styles.brandTitle}>TICKETFREE</Text>
        <Text style={styles.tagline}>{t(language, 'tagline')}</Text>
      </Animated.View>

      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  glowOrbTop: {
    position: 'absolute',
    top: '15%',
    left: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(118, 43, 250, 0.28)',
  },
  glowOrbBottom: {
    position: 'absolute',
    bottom: '15%',
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(240, 37, 168, 0.22)',
  },
  logoWrapper: {
    width: 190,
    height: 190,
    borderRadius: 36,
    shadowColor: COLORS.pink,
    shadowOpacity: 0.55,
    shadowRadius: 28,
    elevation: 16,
    marginBottom: 24,
  },
  logo: {
    width: '100%',
    height: '100%',
    borderRadius: 36,
  },
  brandTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 8,
  },
  tagline: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  progressTrack: {
    marginTop: 36,
    width: 160,
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.pink,
    borderRadius: 999,
  },
});
