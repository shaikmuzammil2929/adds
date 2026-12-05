import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../src/theme/colors';
import { apiFetch } from '../../src/api/client';
import { useAuthStore } from '../../src/store/authStore';
import { LANGUAGE_LABELS, SupportedLang, t } from '../../src/i18n/translations';

const USER_CATEGORIES = [
  'Business Owner', 'Influencer', 'Content Creator', 'Dancer', 'Singer', 'Actor',
  'Film Director', 'Film Producer', 'Writer / Screenwriter', 'Music Director / Musician',
  'Photographer', 'Videographer', 'Video Editor', 'Model', 'Artist', 'Comedian',
  'Chef / Food Creator', 'Tech Reviewer', 'Educator', 'Event Organizer', 'Student',
  'General User', 'Service Provider', 'Other',
];

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { setSession, language, setLanguage } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('creator@ticketfree.app');
  const [password, setPassword] = useState('TicketFree@2026');
  const [showPw, setShowPw] = useState(false);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Content Creator']);
  const [loading, setLoading] = useState(false);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ identifier: identifier.trim(), password }),
        });
        await setSession(res.user, res.accessToken);
        router.replace('/(tabs)');
      } else {
        if (!username.trim() || !displayName.trim() || !identifier.trim()) {
          Alert.alert('Missing Fields', 'Please enter username, display name, and email/phone.');
          return;
        }
        const isEmail = identifier.includes('@');
        const res = await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            username: username.trim(),
            displayName: displayName.trim(),
            ...(isEmail ? { email: identifier.trim() } : { phone: identifier.trim() }),
            password,
            language,
            categories: selectedCategories.length ? selectedCategories : ['General User'],
            ...(referralCode.trim() ? { referralCode: referralCode.trim() } : {}),
          }),
        });
        await setSession(res.user, res.accessToken);
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      Alert.alert('Authentication Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#080817', '#130B2E', '#080817']} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Language Switcher Bar */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.langRow}>
            {(Object.keys(LANGUAGE_LABELS) as SupportedLang[]).map((code) => (
              <TouchableOpacity
                key={code}
                style={[styles.langPill, language === code && styles.langPillActive]}
                onPress={() => setLanguage(code)}
              >
                <Text style={[styles.langText, language === code && styles.langTextActive]}>
                  {LANGUAGE_LABELS[code]}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.welcome}>{t(language, 'welcome')}</Text>
          <Text style={styles.tagline}>{t(language, 'tagline')}</Text>

          {/* Login / Register Toggle */}
          <View style={styles.segment}>
            <TouchableOpacity
              style={[styles.segBtn, mode === 'login' && styles.segBtnActive]}
              onPress={() => setMode('login')}
            >
              <Text style={[styles.segText, mode === 'login' && styles.segTextActive]}>
                {t(language, 'login')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segBtn, mode === 'register' && styles.segBtnActive]}
              onPress={() => setMode('register')}
            >
              <Text style={[styles.segText, mode === 'register' && styles.segTextActive]}>
                {t(language, 'register')}
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'register' && (
            <>
              <View style={styles.inputBox}>
                <Ionicons name="person-outline" size={18} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.input}
                  placeholder="Username (e.g. aarav_creates)"
                  placeholderTextColor={COLORS.textSecondary}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                />
              </View>
              <View style={styles.inputBox}>
                <Ionicons name="sparkles-outline" size={18} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.input}
                  placeholder="Full Name / Display Name"
                  placeholderTextColor={COLORS.textSecondary}
                  value={displayName}
                  onChangeText={setDisplayName}
                />
              </View>
            </>
          )}

          <View style={styles.inputBox}>
            <Ionicons name="mail-outline" size={18} color={COLORS.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Email or Mobile Number"
              placeholderTextColor={COLORS.textSecondary}
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputBox}>
            <Ionicons name="lock-closed-outline" size={18} color={COLORS.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={COLORS.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPw}
            />
            <TouchableOpacity onPress={() => setShowPw(!showPw)}>
              <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          {mode === 'register' && (
            <>
              <View style={styles.inputBox}>
                <Ionicons name="gift-outline" size={18} color={COLORS.textSecondary} />
                <TextInput
                  style={styles.input}
                  placeholder="Referral Code (Optional)"
                  placeholderTextColor={COLORS.textSecondary}
                  value={referralCode}
                  onChangeText={setReferralCode}
                  autoCapitalize="characters"
                />
              </View>

              <Text style={styles.catLabel}>Select Your Categories (Multi-select)</Text>
              <View style={styles.catGrid}>
                {USER_CATEGORIES.map((cat) => {
                  const active = selectedCategories.includes(cat);
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.catChip, active && styles.catChipActive]}
                      onPress={() => toggleCategory(cat)}
                    >
                      <Text style={[styles.catChipText, active && styles.catChipTextActive]}>{cat}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          <TouchableOpacity onPress={handleSubmit} disabled={loading} activeOpacity={0.85} style={{ width: '100%' }}>
            <LinearGradient colors={[COLORS.purple, COLORS.pink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>
                {loading ? 'Please wait...' : mode === 'login' ? t(language, 'login') : t(language, 'register')}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.guestBtn} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.guestBtnText}>Browse Public Feed as Guest →</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  langRow: {
    maxHeight: 40,
    marginBottom: 14,
  },
  langPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginRight: 8,
    backgroundColor: COLORS.card,
  },
  langPillActive: {
    backgroundColor: COLORS.purple,
    borderColor: COLORS.pink,
  },
  langText: { color: COLORS.textSecondary, fontSize: 12 },
  langTextActive: { color: COLORS.text, fontWeight: '700' },
  logo: { width: 92, height: 92, borderRadius: 22, marginBottom: 12 },
  welcome: { color: COLORS.text, fontSize: 22, fontWeight: '800' },
  tagline: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4, marginBottom: 20 },
  segment: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  segBtnActive: { backgroundColor: COLORS.purple },
  segText: { color: COLORS.textSecondary, fontWeight: '600' },
  segTextActive: { color: COLORS.text, fontWeight: '700' },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    gap: 10,
  },
  input: { flex: 1, color: COLORS.text, fontSize: 15 },
  catLabel: {
    alignSelf: 'flex-start',
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 8,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
    width: '100%',
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  catChipActive: { backgroundColor: COLORS.purple, borderColor: COLORS.pink },
  catChipText: { color: COLORS.textSecondary, fontSize: 12 },
  catChipTextActive: { color: COLORS.text, fontWeight: '700' },
  primaryBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  guestBtn: { marginTop: 18, padding: 10 },
  guestBtnText: { color: COLORS.blue, fontSize: 14, fontWeight: '600' },
});
