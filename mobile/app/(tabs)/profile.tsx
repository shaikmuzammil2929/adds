import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { COLORS } from '../../src/theme/colors';
import { AppHeader } from '../../src/components/AppHeader';
import { apiFetch } from '../../src/api/client';
import { useAuthStore } from '../../src/store/authStore';

export default function ProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, setSession, accessToken } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'Posts' | 'Reels' | 'Saved' | 'Shop'>('Posts');
  const [editVisible, setEditVisible] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');

  const { data: meData } = useQuery({
    queryKey: ['me', user?.id],
    queryFn: () => apiFetch('/users/me'),
    enabled: Boolean(user),
  });

  const { data: studioData } = useQuery({
    queryKey: ['creator-studio', user?.id],
    queryFn: () => apiFetch('/creator/studio'),
    enabled: Boolean(user),
  });

  const handleSaveProfile = async () => {
    try {
      const updated = await apiFetch('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ displayName, bio }),
      });
      if (accessToken) {
        await setSession(updated, accessToken);
      }
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setEditVisible(false);
    } catch (err: any) {
      Alert.alert('Update Failed', err.message);
    }
  };

  if (!user) {
    return (
      <View style={styles.root}>
        <AppHeader />
        <View style={styles.guestBox}>
          <Ionicons name="person-circle-outline" size={72} color={COLORS.purple} />
          <Text style={styles.guestTitle}>Sign in to TicketFree</Text>
          <Text style={styles.guestSub}>Manage your creator profile, Earn Tab rewards, Jai Shri Ram Coins, and Wallet.</Text>
          <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.editBtnText}>Login / Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const profile = meData || user;
  const counts = meData?._count || { videos: 0, followers: 0, following: 0 };
  const videos = studioData?.videos || [];

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Top Profile Row */}
        <View style={styles.topRow}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={34} color={COLORS.text} />
          </View>
          <View style={styles.statsWrap}>
            <View style={styles.statCol}>
              <Text style={styles.statNum}>{counts.videos}</Text>
              <Text style={styles.statLbl}>Posts</Text>
            </View>
            <View style={styles.statCol}>
              <Text style={styles.statNum}>{counts.followers}</Text>
              <Text style={styles.statLbl}>Followers</Text>
            </View>
            <View style={styles.statCol}>
              <Text style={styles.statNum}>{counts.following}</Text>
              <Text style={styles.statLbl}>Following</Text>
            </View>
          </View>
        </View>

        {/* Name & Bio */}
        <View style={styles.bioSection}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.handle}>@{profile.username}</Text>
            {profile.isVerified && <Ionicons name="checkmark-circle" size={16} color={COLORS.blue} />}
          </View>
          <Text style={styles.categories}>{(profile.categories || ['Creator']).join(' | ')}</Text>
          <Text style={styles.bio}>{profile.bio || 'Create. Share. Go Live. Grow.'}</Text>
        </View>

        {/* Edit Profile + Quick Actions Gear */}
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.editBtn} onPress={() => setEditVisible(true)}>
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.gearBtn} onPress={() => router.push('/quick-actions')}>
            <Ionicons name="settings-outline" size={20} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Sub-tabs: Posts | Reels | Saved | Shop */}
        <View style={styles.tabRow}>
          {(['Posts', 'Reels', 'Saved', 'Shop'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabItem, activeTab === tab && styles.tabItemActive]}
              onPress={() => (tab === 'Shop' ? router.push('/local') : setActiveTab(tab))}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Grid */}
        <View style={styles.grid}>
          {videos.map((v: any) => (
            <TouchableOpacity key={v.id} style={styles.gridItem} onPress={() => router.push('/(tabs)')}>
              <Image
                source={{ uri: v.thumbnailUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400' }}
                style={styles.gridImg}
              />
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={[styles.gridItem, styles.addPostTile]} onPress={() => router.push('/(tabs)/create')}>
            <Ionicons name="add" size={30} color={COLORS.text} />
            <Text style={{ color: COLORS.textSecondary, fontSize: 12, marginTop: 4 }}>Add Post</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Display Name"
              placeholderTextColor={COLORS.textSecondary}
              value={displayName}
              onChangeText={setDisplayName}
            />
            <TextInput
              style={[styles.modalInput, { height: 80 }]}
              placeholder="Bio"
              placeholderTextColor={COLORS.textSecondary}
              value={bio}
              onChangeText={setBio}
              multiline
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.editBtn, { flex: 1, backgroundColor: COLORS.bgSecondary }]} onPress={() => setEditVisible(false)}>
                <Text style={styles.editBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.editBtn, { flex: 1 }]} onPress={handleSaveProfile}>
                <Text style={styles.editBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingBottom: 36 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 14 },
  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.pink,
  },
  statsWrap: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  statCol: { alignItems: 'center' },
  statNum: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  statLbl: { color: COLORS.textSecondary, fontSize: 12 },
  bioSection: { marginBottom: 14 },
  handle: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  categories: { color: COLORS.textSecondary, fontSize: 12, marginTop: 3 },
  bio: { color: COLORS.text, fontSize: 13, marginTop: 4 },
  btnRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  editBtn: {
    flex: 1,
    backgroundColor: COLORS.purple,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  editBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 14 },
  gearBtn: {
    width: 46,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    marginBottom: 12,
  },
  tabItem: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  tabItemActive: { borderBottomWidth: 2, borderBottomColor: COLORS.pink },
  tabText: { color: COLORS.textSecondary, fontWeight: '600' },
  tabTextActive: { color: COLORS.text, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridItem: { width: '31.5%', aspectRatio: 0.85, borderRadius: 12, overflow: 'hidden', backgroundColor: COLORS.card },
  gridImg: { width: '100%', height: '100%' },
  addPostTile: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.cardBorder },
  guestBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 },
  guestTitle: { color: COLORS.text, fontSize: 20, fontWeight: '800' },
  guestSub: { color: COLORS.textSecondary, textAlign: 'center', marginBottom: 8 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.card, borderRadius: 18, padding: 18, gap: 12 },
  modalTitle: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  modalInput: {
    backgroundColor: COLORS.bgSecondary,
    color: COLORS.text,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
});
