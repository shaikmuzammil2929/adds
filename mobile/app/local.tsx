import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { apiFetch } from '../src/api/client';

const RADII = [1, 3, 5, 10, 15, 25];

export default function LocalMarketplaceScreen() {
  const router = useRouter();
  const [radiusKm, setRadiusKm] = useState(10);
  const [city, setCity] = useState('');
  const [q, setQ] = useState('');

  const { data } = useQuery({
    queryKey: ['local-businesses', radiusKm, city, q],
    queryFn: () =>
      apiFetch(
        `/local/businesses?lat=17.4326&lng=78.4071&radius_km=${radiusKm}&city=${encodeURIComponent(city)}&q=${encodeURIComponent(q)}`
      ),
  });

  const handleWhatsApp = async (bizId: string, listingTitle?: string) => {
    const res = await apiFetch(`/local/businesses/${bizId}/whatsapp-enquiry`, {
      method: 'POST',
      body: JSON.stringify({ listingTitle }),
    });
    Linking.openURL(res.whatsappUrl);
  };

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Ionicons name="storefront" size={22} color={COLORS.blue} />
          <Text style={styles.title}>Local Shops & Services</Text>
        </View>

        <Text style={styles.disclaimer}>
          {data?.disclaimer || 'TicketFree is a local discovery platform. Prices, stock, delivery/pickup and payment are agreed directly with the business.'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Search shops, groceries, electricians..."
          placeholderTextColor={COLORS.textSecondary}
          value={q}
          onChangeText={setQ}
        />

        <Text style={styles.label}>Select Discovery Radius (Server-Side Geospatial)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
          {RADII.map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.radPill, radiusKm === r && styles.radPillActive]}
              onPress={() => setRadiusKm(r)}
            >
              <Text style={[styles.radText, radiusKm === r && { color: COLORS.text, fontWeight: '800' }]}>{r} km</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {(data?.items || []).map((biz: any) => (
          <View key={biz.id} style={styles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.bizName}>{biz.brandName}</Text>
              {biz.distanceKm !== null && <Text style={styles.dist}>{biz.distanceKm} km</Text>}
            </View>
            <Text style={styles.bizCat}>{biz.category} • {biz.city} • {biz.deliveryMode}</Text>
            <Text style={styles.bizDesc}>{biz.description}</Text>

            {(biz.listings || []).map((l: any) => (
              <View key={l.id} style={styles.listingRow}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: COLORS.text, fontWeight: '700', fontSize: 13 }}>{l.title}</Text>
                  <Text style={{ color: COLORS.gold, fontSize: 12 }}>{l.priceLabel} {l.offerText ? `• ${l.offerText}` : ''}</Text>
                </View>
                <TouchableOpacity style={styles.waBtn} onPress={() => handleWhatsApp(biz.id, l.title)}>
                  <Ionicons name="logo-whatsapp" size={16} color={COLORS.text} />
                  <Text style={{ color: COLORS.text, fontSize: 11, fontWeight: '700' }}>Enquire</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingBottom: 36 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  title: { color: COLORS.text, fontSize: 20, fontWeight: '800' },
  disclaimer: { color: COLORS.textSecondary, fontSize: 11, backgroundColor: COLORS.card, padding: 10, borderRadius: 10, marginBottom: 12 },
  input: { backgroundColor: COLORS.card, color: COLORS.text, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 12 },
  label: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 8 },
  radPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: COLORS.card, marginRight: 8, borderWidth: 1, borderColor: COLORS.cardBorder },
  radPillActive: { backgroundColor: COLORS.purple, borderColor: COLORS.pink },
  radText: { color: COLORS.textSecondary, fontSize: 12 },
  card: { backgroundColor: COLORS.card, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 12 },
  bizName: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  dist: { color: COLORS.success, fontSize: 12, fontWeight: '700' },
  bizCat: { color: COLORS.blue, fontSize: 12, marginTop: 2, marginBottom: 6 },
  bizDesc: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 10 },
  listingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.bgSecondary, padding: 10, borderRadius: 10, marginTop: 6 },
  waBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#16A34A', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
});
