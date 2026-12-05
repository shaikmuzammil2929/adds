import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { COLORS } from '../../src/theme/colors';
import { AppHeader } from '../../src/components/AppHeader';
import { apiFetch } from '../../src/api/client';

export default function ExploreScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('Trending');

  const { data } = useQuery({
    queryKey: ['explore', search, selectedCat],
    queryFn: () => apiFetch(`/explore?q=${encodeURIComponent(search)}&category=${encodeURIComponent(selectedCat)}`),
  });

  const stats = data?.globalActivity || { viewsToday: 0, activeChallenges: 0, liveCreators: 0 };
  const categories: string[] = data?.categories || ['Trending', 'Challenge', 'Movie', 'Music', 'Dance', 'Comedy', 'Food'];
  const trendingVideos: any[] = data?.trendingVideos || [];

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search hashtags, accounts, places..."
            placeholderTextColor={COLORS.textSecondary}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Global Activity Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Global Activity</Text>
            <View style={styles.liveBadge}>
              <Text style={styles.liveText}>● Live</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.viewsToday.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Views Today</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: COLORS.pink }]}>{stats.activeChallenges}</Text>
              <Text style={styles.statLabel}>Active Challenges</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: COLORS.success }]}>{stats.liveCreators}</Text>
              <Text style={styles.statLabel}>Creators</Text>
            </View>
          </View>
        </View>

        {/* Ecosystem Quick Navigation Pills */}
        <View style={styles.quickNavGrid}>
          <TouchableOpacity style={styles.quickNavCard} onPress={() => router.push('/places')}>
            <Ionicons name="location" size={20} color={COLORS.success} />
            <Text style={styles.quickNavText}>Trending Places</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickNavCard} onPress={() => router.push('/earn')}>
            <Ionicons name="trophy" size={20} color={COLORS.gold} />
            <Text style={styles.quickNavText}>Earn & Campaigns</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickNavCard} onPress={() => router.push('/local')}>
            <Ionicons name="storefront" size={20} color={COLORS.blue} />
            <Text style={styles.quickNavText}>Local Shops</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickNavCard} onPress={() => router.push('/referrals')}>
            <Ionicons name="gift" size={20} color={COLORS.pink} />
            <Text style={styles.quickNavText}>Refer & Earn</Text>
          </TouchableOpacity>
        </View>

        {/* Category Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 12 }}>
          {categories.map((cat) => {
            const active = selectedCat === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catPill, active && styles.catPillActive]}
                onPress={() => setSelectedCat(cat)}
              >
                <Text style={[styles.catText, active && styles.catTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Trending Videos */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🔥 Trending Videos</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.videoGrid}>
          {trendingVideos.map((v, idx) => (
            <TouchableOpacity key={v.id} style={styles.videoThumbCard} onPress={() => router.push('/(tabs)')}>
              <Image
                source={{ uri: v.thumbnailUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400' }}
                style={styles.thumbImg}
              />
              <View style={styles.rankBadge}>
                <Text style={styles.rankText}>#{idx + 1}</Text>
              </View>
              <View style={styles.thumbOverlay}>
                <Text style={styles.thumbTitle} numberOfLines={1}>{v.title}</Text>
                <Text style={styles.thumbViews}>▶ {v.verifiedViews.toLocaleString()} verified</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 14, paddingBottom: 32 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    gap: 10,
    marginBottom: 14,
  },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 14 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 14,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  liveBadge: { backgroundColor: 'rgba(34,197,94,0.18)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  liveText: { color: COLORS.success, fontSize: 12, fontWeight: '700' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { color: COLORS.blue, fontSize: 18, fontWeight: '800' },
  statLabel: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  quickNavGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quickNavCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    padding: 12,
  },
  quickNavText: { color: COLORS.text, fontWeight: '700', fontSize: 13 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.card,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  catPillActive: { backgroundColor: COLORS.purple, borderColor: COLORS.pink },
  catText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600' },
  catTextActive: { color: COLORS.text },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  seeAll: { color: COLORS.pink, fontSize: 13, fontWeight: '700' },
  videoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  videoThumbCard: {
    width: '48%',
    height: 210,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
  },
  thumbImg: { width: '100%', height: '100%' },
  rankBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: COLORS.pink,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  rankText: { color: COLORS.text, fontSize: 11, fontWeight: '800' },
  thumbOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
    backgroundColor: 'rgba(8,8,23,0.75)',
  },
  thumbTitle: { color: COLORS.text, fontSize: 13, fontWeight: '700' },
  thumbViews: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
});
