import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { useAuthStore } from '../src/store/authStore';

export default function QuickActionsScreen() {
  const router = useRouter();
  const clearSession = useAuthStore((s) => s.clearSession);

  const actions = [
    { label: 'Go Live', icon: 'videocam-outline', color: COLORS.pink, route: '/live' },
    { label: 'Creator Studio & Analytics', icon: 'bar-chart-outline', color: COLORS.blue, route: '/creator-studio' },
    { label: 'Earn Tab & Campaigns', icon: 'trophy-outline', color: COLORS.gold, route: '/earn' },
    { label: 'Jai Shri Ram Coin Centre', icon: 'sparkles-outline', color: COLORS.gold, route: '/coins' },
    { label: 'Refer & Earn (3 Coins)', icon: 'gift-outline', color: COLORS.pink, route: '/referrals' },
    { label: 'Wallet & Payouts', icon: 'wallet-outline', color: COLORS.success, route: '/wallet' },
    { label: 'Local Shops & Services', icon: 'storefront-outline', color: COLORS.blue, route: '/local' },
    { label: 'Privacy, Language & Safety', icon: 'shield-checkmark-outline', color: COLORS.textSecondary, route: '/safety' },
  ];

  const handleLogout = async () => {
    await clearSession();
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Quick Actions</Text>
        </View>

        {actions.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={styles.rowCard}
            onPress={() => router.push(item.route as any)}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name={item.icon as any} size={22} color={item.color} />
              <Text style={styles.rowText}>{item.label}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={[styles.rowCard, { borderColor: 'rgba(239,68,68,0.4)' }]} onPress={handleLogout}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Ionicons name="log-out-outline" size={22} color={COLORS.danger} />
            <Text style={[styles.rowText, { color: COLORS.danger }]}>Logout</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.danger} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingBottom: 36 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '800' },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 10,
  },
  rowText: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
});
