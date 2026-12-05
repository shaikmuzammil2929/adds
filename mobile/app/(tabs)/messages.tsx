import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { COLORS } from '../../src/theme/colors';
import { AppHeader } from '../../src/components/AppHeader';
import { apiFetch } from '../../src/api/client';
import { useAuthStore } from '../../src/store/authStore';

export default function MessagesScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const { data } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => apiFetch('/messages/conversations'),
    enabled: Boolean(user),
  });

  const conversations = data?.items || [];

  return (
    <View style={styles.root}>
      <AppHeader />
      <View style={styles.body}>
        <Text style={styles.title}>Messages</Text>

        {!user ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Sign in to view your messages and chat with creators or businesses.</Text>
            <TouchableOpacity style={styles.loginBtn} onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.loginBtnText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={conversations}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.chatRow}
                onPress={() => router.push({ pathname: '/chat/[id]', params: { id: item.id, name: item.peer?.displayName } })}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{(item.peer?.displayName || 'T').slice(0, 2).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{item.peer?.displayName || 'Creator'}</Text>
                    {item.peer?.isVerified && <Ionicons name="checkmark-circle" size={14} color={COLORS.blue} />}
                  </View>
                  <Text style={styles.lastMsg} numberOfLines={1}>
                    {item.lastMessage?.body || 'Start a conversation'}
                  </Text>
                </View>
                {item.unreadCount > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{item.unreadCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={{ color: COLORS.textSecondary, textAlign: 'center', marginTop: 24 }}>
                No conversations yet.
              </Text>
            }
          />
        )}

        {/* Quick Actions matching Screen 9 */}
        <Text style={styles.qaTitle}>Quick Actions</Text>
        <View style={styles.qaRow}>
          <TouchableOpacity style={styles.qaBox} onPress={() => router.push('/(tabs)/create')}>
            <Ionicons name="camera-outline" size={22} color={COLORS.text} />
            <Text style={styles.qaLabel}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.qaBox} onPress={() => router.push('/live')}>
            <Ionicons name="videocam-outline" size={22} color={COLORS.text} />
            <Text style={styles.qaLabel}>Video Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.qaBox} onPress={() => Alert.alert('Send Hearts', 'Tap a creator video to send likes & support!')}>
            <Ionicons name="heart-outline" size={22} color={COLORS.pink} />
            <Text style={styles.qaLabel}>Send Hearts</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  body: { flex: 1, padding: 14 },
  title: { color: COLORS.text, fontSize: 22, fontWeight: '800', marginBottom: 14 },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 10,
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: COLORS.text, fontWeight: '800', fontSize: 15 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { color: COLORS.text, fontWeight: '700', fontSize: 15 },
  lastMsg: { color: COLORS.textSecondary, fontSize: 13, marginTop: 2 },
  unreadBadge: {
    backgroundColor: COLORS.pink,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: { color: COLORS.text, fontSize: 11, fontWeight: '800' },
  qaTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700', marginTop: 14, marginBottom: 10 },
  qaRow: { flexDirection: 'row', gap: 10 },
  qaBox: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  qaLabel: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  emptyCard: {
    backgroundColor: COLORS.card,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  emptyText: { color: COLORS.textSecondary, textAlign: 'center' },
  loginBtn: { backgroundColor: COLORS.purple, paddingHorizontal: 22, paddingVertical: 10, borderRadius: 10 },
  loginBtnText: { color: COLORS.text, fontWeight: '700' },
});
