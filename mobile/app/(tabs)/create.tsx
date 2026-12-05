import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme/colors';
import { AppHeader } from '../../src/components/AppHeader';

const POST_TYPES = [
  { type: 'PHOTO', label: 'Photo', icon: 'image-outline', colors: ['#762BFA', '#A020F0'] as const },
  { type: 'VIDEO', label: 'Video', icon: 'videocam-outline', colors: ['#168CFF', '#4338CA'] as const },
  { type: 'REEL', label: 'Reel', icon: 'film-outline', colors: ['#A020F0', '#F025A8'] as const },
  { type: 'STORY', label: 'Story', icon: 'add-circle-outline', colors: ['#4C1D95', '#762BFA'] as const },
];

export default function CreatePostTypeScreen() {
  const router = useRouter();

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Create New Post</Text>
        <Text style={styles.subtitle}>Share your creativity with the world (max 3 min video)</Text>

        <View style={styles.grid}>
          {POST_TYPES.map((item) => (
            <TouchableOpacity
              key={item.type}
              style={styles.tileWrap}
              activeOpacity={0.85}
              onPress={() => router.push({ pathname: '/create/details', params: { mediaType: item.type } })}
            >
              <LinearGradient colors={item.colors} style={styles.tile}>
                <Ionicons name={item.icon as any} size={36} color={COLORS.text} />
                <Text style={styles.tileLabel}>{item.label}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.liveCard} onPress={() => router.push('/live')}>
          <Ionicons name="radio" size={24} color={COLORS.pink} />
          <View style={{ flex: 1 }}>
            <Text style={styles.liveTitle}>Go Live</Text>
            <Text style={styles.liveSub}>Stream in real-time (subject to policy gate)</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.liveCard} onPress={() => router.push('/earn')}>
          <Ionicons name="trophy" size={24} color={COLORS.gold} />
          <View style={{ flex: 1 }}>
            <Text style={styles.liveTitle}>Submit to Campaign or Earn Challenge</Text>
            <Text style={styles.liveSub}>Link your video to funded brand campaigns</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 20, alignItems: 'center' },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '800', marginTop: 10 },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 6, marginBottom: 26, textAlign: 'center' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    justifyContent: 'center',
    width: '100%',
    marginBottom: 24,
  },
  tileWrap: { width: '46%', aspectRatio: 1 },
  tile: {
    flex: 1,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  tileLabel: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  liveCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 12,
  },
  liveTitle: { color: COLORS.text, fontSize: 15, fontWeight: '700' },
  liveSub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
});
