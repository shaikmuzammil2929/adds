import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import { useAuthStore } from '../store/authStore';

interface AppHeaderProps {
  transparent?: boolean;
  onSearchPress?: () => void;
}

export function AppHeader({ transparent = false, onSearchPress }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, coinBalance } = useAuthStore();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, 8) },
        transparent ? styles.transparent : styles.solid,
      ]}
    >
      <TouchableOpacity style={styles.brandRow} onPress={() => router.push('/(tabs)')} activeOpacity={0.85}>
        <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.brandText}>TICKETFREE</Text>
      </TouchableOpacity>

      <View style={styles.rightRow}>
        {/* Persistent Jai Shri Ram Coin Centre Pill */}
        <TouchableOpacity
          style={styles.coinPill}
          onPress={() => (user ? router.push('/coins') : router.push('/(auth)/login'))}
          accessibilityLabel="Open Jai Shri Ram Coin Centre"
        >
          <Ionicons name="sparkles" size={14} color={COLORS.gold} />
          <Text style={styles.coinText}>{user ? `${coinBalance}` : 'Coins'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onSearchPress || (() => router.push('/(tabs)/explore'))}
          accessibilityLabel="Search"
        >
          <Ionicons name="search-outline" size={22} color={COLORS.text} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => router.push('/notifications')}
          accessibilityLabel="Notifications"
        >
          <Ionicons name="notifications-outline" size={22} color={COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 10,
    zIndex: 20,
  },
  solid: {
    backgroundColor: COLORS.bg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(118,43,250,0.2)',
  },
  transparent: {
    backgroundColor: 'rgba(8, 8, 23, 0.55)',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 30,
    height: 30,
    borderRadius: 8,
  },
  brandText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(250, 204, 21, 0.16)',
    borderColor: 'rgba(250, 204, 21, 0.5)',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  coinText: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: '700',
  },
  iconBtn: {
    padding: 6,
  },
});
