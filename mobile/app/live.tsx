import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Switch, StyleSheet, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../src/theme/colors';

export default function GoLiveScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);

  const handleStartLive = () => {
    Alert.alert(
      'Live Streaming (Later Phase)',
      'Live streaming is gated behind the `live_streaming_enabled` feature flag until RTMP media infrastructure, real-time moderation, and policy approvals are activated by Admin.'
    );
  };

  return (
    <LinearGradient colors={['#080817', '#1C0E3C', '#080817']} style={[styles.root, { paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Go Live</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.center}>
        <LinearGradient colors={[COLORS.pink, COLORS.purple]} style={styles.camCircle}>
          <Ionicons name="videocam" size={44} color={COLORS.text} />
        </LinearGradient>

        <Text style={styles.heading}>Go Live!</Text>
        <Text style={styles.sub}>Share your creativity with the world in real-time</Text>

        <View style={styles.toggleCard}>
          <View style={styles.rowLeft}>
            <Ionicons name="camera-outline" size={22} color={COLORS.text} />
            <Text style={styles.rowText}>Camera</Text>
          </View>
          <Switch value={cameraOn} onValueChange={setCameraOn} trackColor={{ true: COLORS.success }} />
        </View>

        <View style={styles.toggleCard}>
          <View style={styles.rowLeft}>
            <Ionicons name="mic-outline" size={22} color={COLORS.text} />
            <Text style={styles.rowText}>Microphone</Text>
          </View>
          <Switch value={micOn} onValueChange={setMicOn} trackColor={{ true: COLORS.success }} />
        </View>

        <TouchableOpacity onPress={handleStartLive} style={{ width: '100%', marginTop: 18 }}>
          <LinearGradient colors={[COLORS.pink, COLORS.purple]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.startBtn}>
            <Ionicons name="radio" size={20} color={COLORS.text} />
            <Text style={styles.startText}>Start Live Stream</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  topTitle: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  camCircle: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  heading: { color: COLORS.text, fontSize: 26, fontWeight: '800', marginBottom: 8 },
  sub: { color: COLORS.textSecondary, textAlign: 'center', marginBottom: 28 },
  toggleCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginBottom: 12,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  startText: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
});
