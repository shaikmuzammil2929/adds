import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { apiFetch } from '../src/api/client';

export default function CreatorStudioScreen() {
  const router = useRouter();
  const { data } = useQuery({
    queryKey: ['creator-studio'],
    queryFn: () => apiFetch('/creator/studio'),
  });

  const o = data?.overview || { totalVideos: 0, totalRawViews: 0, totalVerifiedViews: 0, totalLikes: 0, totalShares: 0, totalWatchMinutes: 0 };

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Ionicons name="bar-chart" size={22} color={COLORS.blue} />
          <Text style={styles.title}>Creator Studio</Text>
        </View>

        <View style={styles.grid}>
          <View style={styles.statCard}><Text style={styles.val}>{o.totalRawViews.toLocaleString()}</Text><Text style={styles.lbl}>Raw Views</Text></View>
          <View style={styles.statCard}><Text style={[styles.val, { color: COLORS.success }]}>{o.totalVerifiedViews.toLocaleString()}</Text><Text style={styles.lbl}>Verified Views</Text></View>
          <View style={styles.statCard}><Text style={styles.val}>{o.totalWatchMinutes}</Text><Text style={styles.lbl}>Watch Mins</Text></View>
          <View style={styles.statCard}><Text style={[styles.val, { color: COLORS.pink }]}>{o.totalLikes}</Text><Text style={styles.lbl}>Total Likes</Text></View>
        </View>

        <Text style={styles.sectionTitle}>My Videos</Text>
        {(data?.videos || []).map((v: any) => (
          <View key={v.id} style={styles.row}>
            <Text style={{ color: COLORS.text, fontWeight: '700' }}>{v.title}</Text>
            <Text style={{ color: COLORS.textSecondary, fontSize: 12 }}>
              Raw: {v.rawViews} • Verified: {v.verifiedViews} • Status: {v.moderationStatus}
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  statCard: { width: '48%', backgroundColor: COLORS.card, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: COLORS.cardBorder },
  val: { color: COLORS.text, fontSize: 22, fontWeight: '900' },
  lbl: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  row: { backgroundColor: COLORS.card, padding: 12, borderRadius: 12, marginBottom: 8 },
});
