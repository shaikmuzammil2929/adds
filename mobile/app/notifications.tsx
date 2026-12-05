import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { apiFetch } from '../src/api/client';
import { useAuthStore } from '../src/store/authStore';

export default function NotificationsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const { data } = useQuery({
    queryKey: ['notifications', filter],
    queryFn: () => apiFetch(`/notifications?filter=${filter}`),
    enabled: Boolean(user),
  });

  const items = data?.items || [];
  const unreadCount = data?.unreadCount || 0;

  const markAllRead = async () => {
    await apiFetch('/notifications/mark-all-read', { method: 'POST' });
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  return (
    <View style={styles.root}>
      <AppHeader />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Notifications</Text>
        </View>

        <View style={styles.banner}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
            <Ionicons name="notifications" size={20} color={COLORS.pink} />
            <Text style={styles.bannerText}>You have {unreadCount} unread notifications</Text>
          </View>
          <TouchableOpacity style={styles.markBtn} onPress={markAllRead}>
            <Text style={styles.markBtnText}>Mark all as read</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.segment}>
          <TouchableOpacity
            style={[styles.segBtn, filter === 'all' && styles.segActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.segText, filter === 'all' && styles.segTextActive]}>All ({items.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segBtn, filter === 'unread' && styles.segActive]}
            onPress={() => setFilter('unread')}
          >
            <Text style={[styles.segText, filter === 'unread' && styles.segTextActive]}>Unread ({unreadCount})</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={[styles.notifCard, !item.readAt && styles.notifUnread]}>
              <View style={styles.iconCircle}>
                <Ionicons name="sparkles" size={18} color={COLORS.text} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.notifTitle}>{item.title}</Text>
                <Text style={styles.notifBody}>{item.body}</Text>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <Text style={{ color: COLORS.textSecondary, textAlign: 'center', marginTop: 28 }}>
              No notifications yet.
            </Text>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  body: { flex: 1, padding: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '800' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 12,
    gap: 8,
  },
  bannerText: { color: COLORS.text, fontSize: 12, fontWeight: '600', flex: 1 },
  markBtn: { backgroundColor: COLORS.bgSecondary, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  markBtnText: { color: COLORS.text, fontSize: 11, fontWeight: '700' },
  segment: { flexDirection: 'row', backgroundColor: COLORS.card, borderRadius: 12, padding: 4, marginBottom: 14 },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  segActive: { backgroundColor: COLORS.purple },
  segText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 13 },
  segTextActive: { color: COLORS.text, fontWeight: '800' },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    gap: 12,
  },
  notifUnread: { borderWidth: 1, borderColor: COLORS.pink },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifTitle: { color: COLORS.text, fontWeight: '700', fontSize: 14 },
  notifBody: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
});
