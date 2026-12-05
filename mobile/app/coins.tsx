import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { apiFetch } from '../src/api/client';
import { useAuthStore } from '../src/store/authStore';
import { t } from '../src/i18n/translations';

export default function CoinCentreScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, language, setCoinBalance } = useAuthStore();
  const [adState, setAdState] = useState<'IDLE' | 'WATCHING' | 'VERIFYING'>('IDLE');

  const { data } = useQuery({
    queryKey: ['coins-me'],
    queryFn: async () => {
      const res = await apiFetch('/coins/me');
      setCoinBalance(res.balances?.available ?? 0);
      return res;
    },
    enabled: Boolean(user),
  });

  const { data: daily } = useQuery({
    queryKey: ['coins-daily'],
    queryFn: () => apiFetch('/coins/daily-status'),
    enabled: Boolean(user),
  });

  const { data: ledger } = useQuery({
    queryKey: ['coins-ledger'],
    queryFn: () => apiFetch('/coins/ledger'),
    enabled: Boolean(user),
  });

  const startDailyAd = async () => {
    try {
      setAdState('WATCHING');
      await apiFetch('/coins/ad-sessions', { method: 'POST' });
      Alert.alert(
        'Sponsored Ad Preview Started',
        'Ad session created. In production, the coin (+1) is credited only after the ad delivery provider sends a signed server-to-server completion callback (never from client clicks).'
      );
      setAdState('IDLE');
      queryClient.invalidateQueries({ queryKey: ['coins-me'] });
      queryClient.invalidateQueries({ queryKey: ['coins-daily'] });
    } catch (err: any) {
      setAdState('IDLE');
      Alert.alert('Coin Centre', err.message);
    }
  };

  const requestRedemption = async () => {
    try {
      await apiFetch('/coins/payout-requests', {
        method: 'POST',
        body: JSON.stringify({ destination: 'UPI / Verified Bank Account' }),
      });
      Alert.alert('Success', '₹10,000 payout request submitted for Finance Admin review.');
    } catch (err: any) {
      Alert.alert('Redemption Notice', err.message);
    }
  };

  const balances = data?.balances || { available: 0, pending: 0, held: 0, redeemed: 0 };
  const progress = data?.progressPercent || 0;

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Ionicons name="sparkles" size={22} color={COLORS.gold} />
          <Text style={styles.title}>{t(language, 'coinCentre')}</Text>
        </View>

        <LinearGradient colors={['#2C145C', '#1B1435']} style={styles.heroCard}>
          <Text style={styles.heroLabel}>Available Jai Shri Ram Coins</Text>
          <Text style={styles.heroCoins}>{balances.available} Coins</Text>
          <Text style={styles.heroSub}>
            Proposed Equivalent: ₹{(data?.equivalentCashInr ?? 0).toLocaleString()} (100 Coins = ₹10,000)
          </Text>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {balances.available} / {data?.redemptionThresholdCoins ?? 100} coins toward ₹10,000 redemption
          </Text>

          <View style={styles.miniRow}>
            <Text style={styles.miniText}>Pending: {balances.pending}</Text>
            <Text style={styles.miniText}>Held: {balances.held}</Text>
            <Text style={styles.miniText}>Redeemed: {balances.redeemed}</Text>
          </View>
        </LinearGradient>

        {/* Daily Sponsored Ad Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Daily Sponsored-Ad Reward (+1 Coin)</Text>
          <Text style={styles.disclosure}>{daily?.disclosure || t(language, 'coinDisclosure')}</Text>
          <TouchableOpacity
            disabled={daily?.alreadyClaimedToday || adState !== 'IDLE'}
            onPress={startDailyAd}
            style={[styles.claimBtn, daily?.alreadyClaimedToday && { opacity: 0.5 }]}
          >
            <Text style={styles.claimBtnText}>
              {daily?.alreadyClaimedToday
                ? 'Already Claimed Today (IST)'
                : adState === 'WATCHING'
                ? 'Ad Session Active...'
                : 'Watch Today’s Sponsored Ad'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Redemption & Referral */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cash Redemption & Terms</Text>
          <Text style={styles.disclosure}>
            Terms Version: {data?.config?.termsVersion || 'v2.1-proposed'}. Cash redemption requires 100 approved coins, KYC verification, and owner/legal approval.
          </Text>
          <TouchableOpacity style={styles.redeemBtn} onPress={requestRedemption}>
            <Text style={styles.claimBtnText}>Request ₹10,000 Payout</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.refLink} onPress={() => router.push('/referrals')}>
            <Text style={{ color: COLORS.pink, fontWeight: '700' }}>Earn 3 Coins per Valid Friend Referral →</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Coin Ledger History</Text>
        {(ledger?.items || []).map((entry: any) => (
          <View key={entry.id} style={styles.ledgerRow}>
            <View>
              <Text style={styles.ledgerType}>{entry.sourceType}</Text>
              <Text style={styles.ledgerDate}>{new Date(entry.createdAt).toLocaleDateString()}</Text>
            </View>
            <Text style={[styles.ledgerDelta, { color: entry.coinDelta > 0 ? COLORS.success : COLORS.pink }]}>
              {entry.coinDelta > 0 ? `+${entry.coinDelta}` : entry.coinDelta} ({entry.status})
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingBottom: 40 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  title: { color: COLORS.text, fontSize: 19, fontWeight: '800' },
  heroCard: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(250,204,21,0.45)',
    marginBottom: 14,
  },
  heroLabel: { color: COLORS.textSecondary, fontSize: 12 },
  heroCoins: { color: COLORS.gold, fontSize: 32, fontWeight: '900', marginVertical: 4 },
  heroSub: { color: COLORS.text, fontSize: 12, marginBottom: 12 },
  progressTrack: { height: 8, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.gold },
  progressText: { color: COLORS.textSecondary, fontSize: 11, marginTop: 6 },
  miniRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  miniText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 14,
  },
  cardTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700', marginBottom: 8 },
  disclosure: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18, marginBottom: 12 },
  claimBtn: { backgroundColor: COLORS.purple, paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  redeemBtn: { backgroundColor: COLORS.bgSecondary, paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: COLORS.gold },
  claimBtnText: { color: COLORS.text, fontWeight: '800', fontSize: 14 },
  refLink: { marginTop: 12, alignItems: 'center' },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  ledgerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  ledgerType: { color: COLORS.text, fontWeight: '700', fontSize: 13 },
  ledgerDate: { color: COLORS.textSecondary, fontSize: 11 },
  ledgerDelta: { fontWeight: '800', fontSize: 13 },
});
