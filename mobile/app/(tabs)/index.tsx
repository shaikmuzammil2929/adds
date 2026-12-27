import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Image,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
  Share,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import NetInfo from '@react-native-community/netinfo';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { COLORS } from '../../src/theme/colors';
import { AppHeader } from '../../src/components/AppHeader';
import { apiFetch } from '../../src/api/client';
import { useAuthStore } from '../../src/store/authStore';
import { t } from '../../src/i18n/translations';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const ITEM_HEIGHT = SCREEN_HEIGHT - 120;

export default function HomeFeedScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, language, setCoinBalance } = useAuthStore();

  const [tab, setTab] = useState<'for_you' | 'following'>('for_you');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isOffline, setIsOffline] = useState(false);
  const [followedMap, setFollowedMap] = useState<Record<string, boolean>>({});
  const [commentsVideo, setCommentsVideo] = useState<any | null>(null);
  const [commentsList, setCommentsList] = useState<any[]>([]);
  const [commentText, setCommentText] = useState('');

  const lastTapRef = useRef<number>(0);
  const watchStartRef = useRef<number>(Date.now());

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOffline(state.isConnected === false);
    });
    return () => unsub();
  }, []);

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
    queryFn: () => apiFetch(tab === 'for_you' ? '/reels/feed?limit=25' : '/feed?tab=following'),
  });

  const videos = data?.items || [];

  const handleLike = async (videoId: string) => {
    if (!user) return router.push('/(auth)/login');
    try {
      await apiFetch(`/reels/${videoId}/like`, { method: 'POST' });
      queryClient.invalidateQueries({ queryKey: ['feed', tab] });
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleFollow = async (creatorId: string) => {
    if (!user) return router.push('/(auth)/login');
    try {
      const res = await apiFetch(`/users/${creatorId}/follow`, { method: 'POST' });
      setFollowedMap((prev) => ({ ...prev, [creatorId]: Boolean(res.following) }));
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const openComments = async (item: any) => {
    setCommentsVideo(item);
    try {
      const res = await apiFetch(`/reels/${item.id}/comments?sort=top`);
      setCommentsList(res.items || []);
    } catch {
      setCommentsList([]);
    }
  };

  const submitComment = async () => {
    if (!user) return router.push('/(auth)/login');
    if (!commentsVideo || !commentText.trim()) return;
    try {
      const res = await apiFetch(`/reels/${commentsVideo.id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ text: commentText.trim() }),
      });
      setCommentsList((prev) => [res, ...prev]);
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['feed', tab] });
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleSave = async (videoId: string) => {
    if (!user) return router.push('/(auth)/login');
    try {
      const res = await apiFetch(`/reels/${videoId}/save`, { method: 'POST' });
      Alert.alert(res.saved ? 'Saved' : 'Removed', res.saved ? 'Added to your Saved list' : 'Removed from Saved');
      queryClient.invalidateQueries({ queryKey: ['feed', tab] });
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleShare = async (item: any) => {
    try {
      await apiFetch(`/reels/${item.id}/share`, { method: 'POST' });
      await Share.share({ message: `Watch "${item.title}" on R ADDS! https://adds-pxua.vercel.app` });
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
      Alert.alert('Reported', 'This video has been submitted to R ADDS Moderation.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const isActive = index === activeIndex;
    const inPlayerWindow = Math.abs(index - activeIndex) <= 1;
    const shouldPlay = isScreenFocused && isActive && !paused && !isOffline;
    const isFollowingCreator = followedMap[item.creator?.id] ?? false;

    const handleVideoPress = () => {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        if (!item.isLiked) handleLike(item.id);
      } else {
        setPaused((p) => !p);
      }
      lastTapRef.current = now;
    };

    const handlePlaybackStatus = (status: AVPlaybackStatus) => {
      if (!isActive) return;
      if (!status.isLoaded) {
        setBuffering(true);
        return;
      }
      setBuffering(Boolean(status.isBuffering));
      if (status.durationMillis && status.durationMillis > 0) {
        setProgress(Math.min(1, status.positionMillis / status.durationMillis));
      }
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
              onPlaybackStatusUpdate={handlePlaybackStatus}
            />
          ) : item.thumbnailUrl ? (
            <Image source={{ uri: item.thumbnailUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0E0724' }]} />
          )}
        </Pressable>

        {isActive && buffering && (
          <View style={styles.bufferOverlay} pointerEvents="none">
            <ActivityIndicator size="large" color={COLORS.pink} />
          </View>
        )}

        {isActive && paused && (
          <View style={styles.bufferOverlay} pointerEvents="none">
            <Ionicons name="play" size={56} color="rgba(255,255,255,0.8)" />
          </View>
        )}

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

          <TouchableOpacity style={styles.railBtn} onPress={() => openComments(item)}>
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
              <Text style={styles.sponsoredText}>{item.disclosureText || 'Paid Promotion • R ADDS'}</Text>
            </View>
          )}
          <View style={styles.creatorRow}>
            <Text style={styles.username}>@{item.creator?.username || 'creator'}</Text>
            {item.creator?.isVerified && <Ionicons name="checkmark-circle" size={16} color={COLORS.blue} />}
            {item.creator?.id && item.creator.id !== user?.id && (
              <TouchableOpacity style={styles.followChip} onPress={() => handleFollow(item.creator.id)}>
                <Text style={styles.followChipText}>{isFollowingCreator ? 'Following' : 'Follow'}</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.caption} numberOfLines={2}>
            {item.caption || item.title}
          </Text>
          {Boolean(item.hashtags) && <Text style={styles.hashtags}>{item.hashtags}</Text>}
          <View style={styles.soundRow}>
            <Ionicons name="musical-notes" size={14} color={COLORS.text} />
            <Text style={styles.soundText} numberOfLines={1}>{item.soundTitle}</Text>
          </View>
          {isActive && (
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <AppHeader transparent />

      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>Offline — reconnect to stream new Reels</Text>
        </View>
      )}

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
        <FlashList
          data={videos}
          keyExtractor={(item: any) => item.id}
          renderItem={renderItem}
          estimatedItemSize={ITEM_HEIGHT}
          extraData={{ activeIndex, paused, muted, progress, followedMap }}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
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
              setProgress(0);
              setActiveIndex(idx);
            }
          }}
        />
      )}

      {/* Comments Modal */}
      <Modal visible={Boolean(commentsVideo)} animationType="slide" transparent onRequestClose={() => setCommentsVideo(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Comments ({commentsList.length})</Text>
              <TouchableOpacity onPress={() => setCommentsVideo(null)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 320 }}>
              {commentsList.map((c) => (
                <View key={c.id} style={styles.commentRow}>
                  <Text style={styles.commentUser}>@{c.user?.username || 'user'}</Text>
                  <Text style={styles.commentText}>{c.text}</Text>
                </View>
              ))}
              {commentsList.length === 0 && (
                <Text style={{ color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 20 }}>
                  Be the first to comment!
                </Text>
              )}
            </ScrollView>
            <View style={styles.commentInputRow}>
              <TextInput
                style={styles.commentInput}
                placeholder="Add a comment..."
                placeholderTextColor={COLORS.textSecondary}
                value={commentText}
                onChangeText={setCommentText}
              />
              <TouchableOpacity style={styles.sendBtn} onPress={submitComment}>
                <Ionicons name="send" size={18} color={COLORS.text} />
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
  offlineBanner: { backgroundColor: '#7F1D1D', paddingVertical: 6, alignItems: 'center' },
  offlineText: { color: '#FECACA', fontSize: 12, fontWeight: '700' },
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
    height: ITEM_HEIGHT,
    width: '100%',
    backgroundColor: '#04040C',
    justifyContent: 'flex-end',
  },
  bufferOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingBottom: 20,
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
  creatorRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  username: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  followChip: {
    borderWidth: 1,
    borderColor: COLORS.pink,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: 'rgba(240,37,168,0.2)',
  },
  followChipText: { color: COLORS.text, fontSize: 11, fontWeight: '700' },
  caption: { color: COLORS.text, fontSize: 14, lineHeight: 19 },
  hashtags: { color: COLORS.blue, fontSize: 13, marginTop: 3, fontWeight: '600' },
  soundRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  soundText: { color: COLORS.textSecondary, fontSize: 12 },
  progressTrack: {
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: { height: 2, backgroundColor: COLORS.pink },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  retryBtn: { backgroundColor: COLORS.purple, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.bgSecondary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    borderTopWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  commentRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  commentUser: { color: COLORS.pink, fontSize: 12, fontWeight: '700' },
  commentText: { color: COLORS.text, fontSize: 14, marginTop: 2 },
  commentInputRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  commentInput: {
    flex: 1,
    backgroundColor: COLORS.card,
    color: COLORS.text,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sendBtn: { backgroundColor: COLORS.purple, borderRadius: 12, paddingHorizontal: 14, justifyContent: 'center' },
});
