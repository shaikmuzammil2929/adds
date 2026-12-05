import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { apiFetch } from '../src/api/client';
import { useAuthStore } from '../src/store/authStore';

export default function EarnAndCampaignsScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const { data: challengesData } = useQuery({
    queryKey: ['earn-challenges'],
    queryFn: () => apiFetch('/earn/challenges'),
  });

  const { data: campaignsData } = useQuery({
    queryKey: ['campaigns-live'],
    queryFn: () => apiFetch('/campaigns'),
  });

  const joinChallenge = async (id: string) => {
    if (!user) return router.push('/(auth)/login');
    try {
      await apiFetch(`/earn/challenges/${id}/participate`, { method: 'POST', body: JSON.stringify({}) });
      Alert.alert('Joined Challenge', 'Upload your video from Create to link it to this challenge!');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const joinCampaign = async (id: string) => {
    if (!user) return router.push('/(auth)/login');
    try {
      await apiFetch(`/campaigns/${id}/participate`, { method: 'POST' });
      Alert.alert('Campaign Accepted', 'Now create & submit your promotional video with Paid Promotion disclosure.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Ionicons name="trophy" size={22} color={COLORS.gold} />
          <Text style={styles.title}>Earn Tab & Campaigns</Text>
        </View>

        <Text style={styles.sectionTitle}>TicketFree Earn Challenges</Text>
        {(challengesData?.items || []).map((ch: any) => (
          <View key={ch.id} style={styles.card}>
            <View style={styles.badge}><Text style={styles.badgeText}>Reward: ₹{ch.rewardAmount.toLocaleString()}</Text></View>
            <Text style={styles.cardTitle}>{ch.title}</Text>
            <Text style={styles.cardSub}>{ch.description}</Text>
            <Text style={styles.meta}>Target: {ch.verifiedViewTarget.toLocaleString()} verified views • {ch.winnerSlots} winner slots</Text>
            <TouchableOpacity style={styles.btn} onPress={() => joinChallenge(ch.id)}>
              <Text style={styles.btnText}>Participate in Challenge</Text>
            </TouchableOpacity>
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Business Advertising Campaigns</Text>
        {(campaignsData?.items || []).map((c: any) => (
          <View key={c.id} style={styles.card}>
            <View style={[styles.badge, { backgroundColor: 'rgba(22,140,255,0.2)' }]}>
              <Text style={[styles.badgeText, { color: COLORS.blue }]}>{c.business?.brandName} • ₹{c.rewardAmount.toLocaleString()}</Text>
            </View>
            <Text style={styles.cardTitle}>{c.title}</Text>
            <Text style={styles.cardSub}>{c.brief}</Text>
            <Text style={styles.meta}>Target: {c.verifiedViewTarget.toLocaleString()} verified views • {c.winnerSlots} slots</Text>
            <TouchableOpacity style={[styles.btn, { backgroundColor: COLORS.pink }]} onPress={() => joinCampaign(c.id)}>
              <Text style={styles.btnText}>Accept & Participate</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingBottom: 36 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  title: { color: COLORS.text, fontSize: 20, fontWeight: '800' },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 12,
  },
  badge: { alignSelf: 'flex-start', backgroundColor: 'rgba(250,204,21,0.18)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginBottom: 8 },
  badgeText: { color: COLORS.gold, fontSize: 12, fontWeight: '800' },
  cardTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 4 },
  cardSub: { color: COLORS.textSecondary, fontSize: 13, marginBottom: 8 },
  meta: { color: COLORS.blue, fontSize: 12, fontWeight: '600', marginBottom: 12 },
  btn: { backgroundColor: COLORS.purple, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  btnText: { color: COLORS.text, fontWeight: '700' },
});
