import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Share, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { apiFetch } from '../src/api/client';
import { useAuthStore } from '../src/store/authStore';

export default function ReferralsScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const { data } = useQuery({
    queryKey: ['referrals-me'],
    queryFn: () => apiFetch('/referrals/me'),
    enabled: Boolean(user),
  });

  const shareInvite = async () => {
    if (!data?.code) return;
    await Share.share({
      message: `Join me on TicketFree! Use my referral code ${data.code} when you register: ${data.shareLink}`,
    });
  };

  const stats = data?.stats || { totalInvited: 0, pending: 0, approved: 0, rejected: 0, coinsEarned: 0 };

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Ionicons name="gift" size={22} color={COLORS.pink} />
          <Text style={styles.title}>Friend Referral Programme</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Earn {data?.coinsPerReferral ?? 3} Jai Shri Ram Coins per Valid Referral</Text>
          <Text style={styles.sub}>
            Your friend must be a genuinely new user who installs TicketFree, registers with OTP, and passes anti-fraud checks.
          </Text>
          <View style={styles.codeBox}>
            <Text style={styles.codeText}>{data?.code || 'SIGN IN FOR CODE'}</Text>
          </View>
          <TouchableOpacity style={styles.shareBtn} onPress={shareInvite}>
            <Ionicons name="share-social" size={18} color={COLORS.text} />
            <Text style={styles.shareText}>Share Invite Link / WhatsApp</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}><Text style={styles.statVal}>{stats.totalInvited}</Text><Text style={styles.statLbl}>Invited</Text></View>
          <View style={styles.statCard}><Text style={styles.statVal}>{stats.pending}</Text><Text style={styles.statLbl}>Pending</Text></View>
          <View style={styles.statCard}><Text style={[styles.statVal, { color: COLORS.success }]}>{stats.approved}</Text><Text style={styles.statLbl}>Approved</Text></View>
          <View style={styles.statCard}><Text style={[styles.statVal, { color: COLORS.gold }]}>{stats.coinsEarned}</Text><Text style={styles.statLbl}>Coins</Text></View>
        </View>

        <Text style={styles.sectionTitle}>Referral History</Text>
        {(data?.history || []).map((item: any) => (
          <View key={item.id} style={styles.row}>
            <View>
              <Text style={{ color: COLORS.text, fontWeight: '700' }}>{item.maskedName}</Text>
              <Text style={{ color: COLORS.textSecondary, fontSize: 11 }}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
            <Text style={{ color: item.status === 'APPROVED' ? COLORS.success : COLORS.warning, fontWeight: '700' }}>
              {item.status} {item.coinsAwarded > 0 ? `(+${item.coinsAwarded})` : ''}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  title: { color: COLORS.text, fontSize: 20, fontWeight: '800' },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 14,
  },
  cardTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 6 },
  sub: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18, marginBottom: 14 },
  codeBox: {
    backgroundColor: COLORS.bgSecondary,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.pink,
    marginBottom: 14,
  },
  codeText: { color: COLORS.gold, fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.purple,
    paddingVertical: 13,
    borderRadius: 12,
  },
  shareText: { color: COLORS.text, fontWeight: '800' },
  statsGrid: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: COLORS.card, padding: 12, borderRadius: 12, alignItems: 'center' },
  statVal: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  statLbl: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
});
