import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../../src/theme/colors';
import { apiFetch } from '../../src/api/client';
import { useAuthStore } from '../../src/store/authStore';

export default function CreatePostDetailsScreen() {
  const { mediaType = 'REEL' } = useLocalSearchParams<{ mediaType?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [locationName, setLocationName] = useState('');
  const [hashtags, setHashtags] = useState('#ticketfree');
  const [category, setCategory] = useState('Entertainment');
  const [durationSec, setDurationSec] = useState(30);
  const [isSponsored, setIsSponsored] = useState(false);
  const [selectedUri, setSelectedUri] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
  const [submitting, setSubmitting] = useState(false);

  const pickMedia = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Needed', 'Please allow media library access to pick a video or photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: mediaType === 'PHOTO' ? ['images'] : ['videos'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const dur = asset.duration ? Math.round(asset.duration / 1000) : 15;
      if (dur > 180) {
        Alert.alert('Duration Limit', 'Maximum video duration is 3 minutes (180 seconds). Please trim your video.');
        return;
      }
      setDurationSec(dur);
      setSelectedUri(asset.uri);
    }
  };

  const handlePublish = async () => {
    if (!user) return router.push('/(auth)/login');
    if (!title.trim()) {
      Alert.alert('Title Required', 'Give your post a catchy title.');
      return;
    }
    if (durationSec > 180) {
      Alert.alert('Duration Limit', 'Video exceeds 3-minute limit.');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/videos/upload-init', {
        method: 'POST',
        body: JSON.stringify({
          filename: `post-${Date.now()}.mp4`,
          contentType: 'video/mp4',
          durationSec,
        }),
      });

      await apiFetch('/videos', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          caption: caption.trim(),
          category,
          mediaType,
          playbackUrl: selectedUri,
          durationSec,
          hashtags,
          locationName: locationName.trim() || undefined,
          isSponsored,
        }),
      });
      Alert.alert('Published!', 'Your post is now live on TicketFree.');
      router.replace('/(tabs)');
    } catch (err: any) {
      Alert.alert('Upload Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Create {mediaType}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Media Preview Card */}
        <TouchableOpacity style={styles.mediaCard} onPress={pickMedia}>
          <Ionicons name="play-circle" size={44} color={COLORS.text} />
          <Text style={styles.mediaText}>Tap to Select Media from Gallery ({durationSec}s)</Text>
          <Text style={styles.mediaSub}>Max 3 minutes (180s) • Trimming & Cover supported</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          placeholder="Give your post a catchy title..."
          placeholderTextColor={COLORS.textSecondary}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, { height: 86, textAlignVertical: 'top' }]}
          placeholder="Tell your story..."
          placeholderTextColor={COLORS.textSecondary}
          value={caption}
          onChangeText={setCaption}
          multiline
        />

        <Text style={styles.label}>Location</Text>
        <View style={styles.iconInput}>
          <Ionicons name="location-outline" size={18} color={COLORS.textSecondary} />
          <TextInput
            style={{ flex: 1, color: COLORS.text }}
            placeholder="Add location (e.g. Mumbai, India)..."
            placeholderTextColor={COLORS.textSecondary}
            value={locationName}
            onChangeText={setLocationName}
          />
        </View>

        <Text style={styles.label}>Hashtags</Text>
        <View style={styles.iconInput}>
          <Text style={{ color: COLORS.textSecondary, fontWeight: '700' }}>#</Text>
          <TextInput
            style={{ flex: 1, color: COLORS.text }}
            placeholder="Add hashtags..."
            placeholderTextColor={COLORS.textSecondary}
            value={hashtags}
            onChangeText={setHashtags}
          />
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchTitle}>Paid / Sponsored Disclosure</Text>
            <Text style={styles.switchSub}>Required for brand promotions & campaign entries</Text>
          </View>
          <Switch value={isSponsored} onValueChange={setIsSponsored} trackColor={{ true: COLORS.pink }} />
        </View>

        <TouchableOpacity onPress={handlePublish} disabled={submitting} activeOpacity={0.85}>
          <LinearGradient colors={[COLORS.purple, COLORS.pink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.postBtn}>
            <Ionicons name="send" size={18} color={COLORS.text} />
            <Text style={styles.postBtnText}>{submitting ? 'Publishing...' : 'Post Now'}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  topTitle: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  scroll: { padding: 16, paddingBottom: 40 },
  mediaCard: {
    height: 150,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 6,
  },
  mediaText: { color: COLORS.text, fontWeight: '700', fontSize: 14 },
  mediaSub: { color: COLORS.textSecondary, fontSize: 11 },
  label: { color: COLORS.text, fontSize: 13, fontWeight: '700', marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 13,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  iconInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  switchTitle: { color: COLORS.text, fontWeight: '700', fontSize: 14 },
  switchSub: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  postBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  postBtnText: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
});
