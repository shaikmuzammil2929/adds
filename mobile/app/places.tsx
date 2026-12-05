import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { apiFetch } from '../src/api/client';

export default function TrendingPlacesScreen() {
  const router = useRouter();
  const { data } = useQuery({
    queryKey: ['places'],
    queryFn: () => apiFetch('/explore/places'),
  });

  const places = data?.places || [];

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <Ionicons name="location" size={22} color={COLORS.success} />
          <Text style={styles.title}>Trending Places</Text>
        </View>

        {places.map((p: any) => (
          <TouchableOpacity
            key={p.city}
            style={styles.placeCard}
            onPress={() => router.push({ pathname: '/local', params: { city: p.city } })}
          >
            <View style={styles.cityIcon}>
              <Ionicons name="business" size={24} color={COLORS.pink} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cityName}>{p.city}</Text>
              <Text style={styles.cityMeta}>{p.postsCount} active posts • {p.tag}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  backBtn: { padding: 6, backgroundColor: COLORS.card, borderRadius: 10 },
  title: { color: COLORS.text, fontSize: 20, fontWeight: '800' },
  placeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 12,
    gap: 14,
  },
  cityIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.bgSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cityName: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  cityMeta: { color: COLORS.textSecondary, fontSize: 12, marginTop: 3 },
});
