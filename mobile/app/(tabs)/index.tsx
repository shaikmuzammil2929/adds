import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Pressable,
  Image,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
  Share,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { COLORS } from '../../src/theme/colors';
import { AppHeader } from '../../src/components/AppHeader';
import { apiFetch } from '../../src/api/client';
import { useAuthStore } from '../../src/store/authStore';
import { t } from '../../src/i18n/translations';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function HomeFeedScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, language, setCoinBalance } = useAuthStore();

  const [tab, setTab] = useState<'for_you' | 'following'>('for_you');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const lastTapRef = useRef<number>(0);
  const watchStartRef = useRef<number>(Date.now());

  useFocusEffect(
    useCallback(() => {
      setIsScreenFocused(true);
      if (user) {
        apiFetch('/coins/me')
          .then((d) => setCoinBalance(d.balances?.available ?? 0))
          .catch(() => {});
      }
      return () => setIsScreenFocused(false);
    }, [user, setCoinBalance])
  );

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['feed', tab],
    queryFn: () => apiFetch(`/feed?tab=${tab}`),
  });

  const videos = data?.items || [];

  const handleLike = async (videoId: string) => {
    if (!user) return router.push('/(auth)/login');
    try {
      await apiFetch(`/videos/${videoId}/like`, { method: 'POST' });
      queryClient.invalidateQueries({ queryKey: ['feed', tab] });
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleSave = async (videoId: string) => {
    if (!user) return router.push('/(auth)/login');
    try {
      const res = await apiFetch(`/videos/${videoId}/save`, { method: 'POST' });
      Alert.alert(res.saved ? 'Saved' : 'Removed', res.saved ? 'Added to your Saved list' : 'Removed from Saved');
      queryClient.invalidateQueries({ queryKey: ['feed', tab] });
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleShare = async (item: any) => {
    try {
      await apiFetch(`/videos/${item.id}/share`, { method: 'POST' });
      await Share.share({ message: `Watch "${item.title}" on TicketFree! https://ticketfree.app/v/${item.id}` });
    } catch {
      // user cancelled share
    }
  };

  const handleReport = async (videoId: string) => {
    if (!user) return router.push('/(auth)/login');
    try {
      await apiFetch(`/videos/${videoId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'User reported from feed' }),
      });
      Alert.alert('Reported', 'This video has been submitted to TicketFree Moderation.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const isActive = index === activeIndex;
    const inPlayerWindow = Math.abs(index - activeIndex) <= 1;
    const shouldPlay = isScreenFocused && isActive && !paused;

    const handleVideoPress = () => {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        if (!item.isLiked) handleLike(item.id);
      } else {
        setPaused((p) => !p);
      }
      lastTapRef.current = now;
    };

    return (
      <View style={styles.videoContainer}>
        <Pressable style={StyleSheet.absoluteFill} onPress={handleVideoPress}>
          {inPlayerWindow ? (
            <Video
              source={{ uri: item.playbackUrl }}
              posterSource={item.thumbnailUrl ? { uri: item.thumbnailUrl } : undefined}
              usePoster={Boolean(item.thumbnailUrl)}
              style={StyleSheet.absoluteFill}
              resizeMode={ResizeMode.COVER}
              shouldPlay={shouldPlay}
              isLooping
              isMuted={muted}
            />
          ) : item.thumbnailUrl ? (
            <Image source={{ uri: item.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0E0724' }]} />
          )}
        </Pressable>

        {/* Top gradient & Mute control */}
        <TouchableOpacity style={styles.muteBtn} onPress={() => setMuted(!muted)}>
          <Ionicons name={muted ? 'volume-mute' : 'volume-high'} size={18} color={COLORS.text} />
        </TouchableOpacity>

        {/* Right Action Rail */}
        <View style={styles.rightRail}>
          <TouchableOpacity
            style={styles.avatarCircle}
            onPress={() => router.push({ pathname: '/(tabs)/profile', params: { userId: item.creator?.id } })}
          >
            <Ionicons name="person" size={22} color={COLORS.text} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.railBtn} onPress={() => handleLike(item.id)}>
            <Ionicons name={item.isLiked ? 'heart' : 'heart-outline'} size={30} color={item.isLiked ? COLORS.pink : COLORS.text} />
            <Text style={styles.railCount}>{item.likesCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.railBtn}
            onPress={() => Alert.alert('Comments', `${item.commentsCount} comments on "${item.title}"`)}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={28} color={COLORS.text} />
            <Text style={styles.railCount}>{item.commentsCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.railBtn} onPress={() => handleShare(item)}>
            <Ionicons name="arrow-redo-outline" size={28} color={COLORS.text} />
            <Text style={styles.railCount}>{item.sharesCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.railBtn} onPress={() => handleSave(item.id)}>
            <Ionicons name={item.isSaved ? 'bookmark' : 'bookmark-outline'} size={26} color={item.isSaved ? COLORS.gold : COLORS.text} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.railBtn} onPress={() => handleReport(item.id)}>
            <Ionicons name="flag-outline" size={22} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Bottom Metadata Overlay */}
        <View style={styles.bottomInfo}>
          {item.isSponsored && (
            <View style={styles.sponsoredBadge}>
              <Text style={styles.sponsoredText}>{item.disclosureText || 'Paid Promotion • TicketFree'}</Text>
            </View>
          )}
          <View style={styles.creatorRow}>
            <Text style={styles.username}>@{item.creator?.username || 'creator'}</Text>
            {item.creator?.isVerified && <Ionicons name="checkmark-circle" size={16} color={COLORS.blue} />}
          </View>
          <Text style={styles.caption} numberOfLines={2}>
            {item.caption || item.title}
          </Text>
          {Boolean(item.hashtags) && <Text style={styles.hashtags}>{item.hashtags}</Text>}
          <View style={styles.soundRow}>
            <Ionicons name="musical-notes" size={14} color={COLORS.text} />
            <Text style={styles.soundText} numberOfLines={1}>{item.soundTitle}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <AppHeader transparent />

      {/* For You / Following Tabs */}
      <View style={styles.feedTabs}>
        <TouchableOpacity
          style={[styles.feedTabBtn, tab === 'for_you' && styles.feedTabActive]}
          onPress={() => setTab('for_you')}
        >
          <Text style={[styles.feedTabText, tab === 'for_you' && styles.feedTabTextActive]}>
            {t(language, 'forYou')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.feedTabBtn, tab === 'following' && styles.feedTabActive]}
          onPress={() => setTab('following')}
        >
          <Text style={[styles.feedTabText, tab === 'following' && styles.feedTabTextActive]}>
            {t(language, 'following')}
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.pink} />
        </View>
      ) : videos.length === 0 ? (
        <View style={styles.center}>
          <Text style={{ color: COLORS.textSecondary, marginBottom: 12 }}>No videos in this feed yet.</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={{ color: COLORS.text, fontWeight: '700' }}>Refresh Feed</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={videos}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          snapToInterval={SCREEN_HEIGHT - 120}
          decelerationRate="fast"
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.y / (SCREEN_HEIGHT - 120));
            if (idx !== activeIndex) {
              const prev = videos[activeIndex];
              const watchDuration = Math.max(1, Math.round((Date.now() - watchStartRef.current) / 1000));
              if (prev?.id) {
                apiFetch(`/reels/${prev.id}/view`, {
                  method: 'POST',
                  body: JSON.stringify({ watchDuration, videoDuration: prev.durationSec || 15 }),
                }).catch(() => {});
              }
              watchStartRef.current = Date.now();
              setPaused(false);
              setActiveIndex(idx);
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  feedTabs: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(8,8,23,0.7)',
    zIndex: 15,
  },
  feedTabBtn: { paddingHorizontal: 18, paddingVertical: 6, borderRadius: 999 },
  feedTabActive: { backgroundColor: COLORS.purple },
  feedTabText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 14 },
  feedTabTextActive: { color: COLORS.text, fontWeight: '800' },
  videoContainer: {
    height: SCREEN_HEIGHT - 120,
    width: '100%',
    backgroundColor: '#04040C',
    justifyContent: 'flex-end',
  },
  muteBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.55)',
    padding: 8,
    borderRadius: 999,
  },
  rightRail: {
    position: 'absolute',
    right: 12,
    bottom: 28,
    alignItems: 'center',
    gap: 16,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.pink,
  },
  railBtn: { alignItems: 'center' },
  railCount: { color: COLORS.text, fontSize: 12, fontWeight: '700', marginTop: 2 },
  bottomInfo: {
    paddingHorizontal: 14,
    paddingBottom: 24,
    paddingRight: 72,
    backgroundColor: 'rgba(8,8,23,0.45)',
  },
  sponsoredBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(240,37,168,0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  sponsoredText: { color: COLORS.text, fontSize: 11, fontWeight: '700' },
  creatorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  username: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  caption: { color: COLORS.text, fontSize: 14, lineHeight: 19 },
  hashtags: { color: COLORS.blue, fontSize: 13, marginTop: 3, fontWeight: '600' },
  soundRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  soundText: { color: COLORS.textSecondary, fontSize: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  retryBtn: { backgroundColor: COLORS.purple, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
});
