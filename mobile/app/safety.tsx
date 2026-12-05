import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { LANGUAGE_LABELS, SupportedLang } from '../src/i18n/translations';
import { useAuthStore } from '../src/store/authStore';
import { apiFetch } from '../src/api/client';

export default function SafetyAndSettingsScreen() {
  const router = useRouter();
  const { user, language, setLanguage, clearSession } = useAuthStore();

  const changeLanguage = async (lang: SupportedLang) => {
    setLanguage(lang);
    if (user) {
      await apiFetch('/users/me', { method: 'PATCH', body: JSON.stringify({ language: lang }) }).catch(() => {});
    }
  };

  const requestDeletion = () => {
    Alert.alert('Delete Account', 'Are you sure you want to submit an account deletion request?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Submit Request',
        style: 'destructive',
        onPress: async () => {
          await apiFetch('/users/me/delete-request', { method: 'POST' });
          await clearSession();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Ionicons name="shield-checkmark" size={22} color={COLORS.success} />
          <Text style={styles.title}>Language, Privacy & Safety</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>App Language</Text>
          {(Object.keys(LANGUAGE_LABELS) as SupportedLang[]).map((code) => (
            <TouchableOpacity key={code} style={styles.langRow} onPress={() => changeLanguage(code)}>
              <Text style={{ color: COLORS.text, fontWeight: '600' }}>{LANGUAGE_LABELS[code]}</Text>
              {language === code && <Ionicons name="checkmark-circle" size={20} color={COLORS.pink} />}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Legal, Policies & Community Guidelines</Text>
          <Text style={styles.policyText}>• Privacy Policy & Data Protection</Text>
          <Text style={styles.policyText}>• Terms of Use & Campaign Creator Terms</Text>
          <Text style={styles.policyText}>• Community Safety & Moderation Appeals</Text>
          <Text style={styles.policyText}>• Copyright & Licensed Music Policy</Text>
        </View>

        {user && (
          <TouchableOpacity style={styles.delBtn} onPress={requestDeletion}>
            <Text style={{ color: COLORS.danger, fontWeight: '800' }}>Request Account Deletion</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingBottom: 36 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  title: { color: COLORS.text, fontSize: 19, fontWeight: '800' },
  card: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 14 },
  cardTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  langRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  policyText: { color: COLORS.textSecondary, fontSize: 13, marginBottom: 6 },
  delBtn: { backgroundColor: 'rgba(239,68,68,0.15)', borderWidth: 1, borderColor: COLORS.danger, padding: 14, borderRadius: 12, alignItems: 'center' },
});
