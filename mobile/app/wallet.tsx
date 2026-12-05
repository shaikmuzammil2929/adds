import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { COLORS } from '../src/theme/colors';
import { AppHeader } from '../src/components/AppHeader';
import { apiFetch } from '../src/api/client';
import { useAuthStore } from '../src/store/authStore';

export default function WalletScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [amount, setAmount] = useState('500');
  const [destination, setDestination] = useState('creator@upi');

  const { data } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => apiFetch('/wallet'),
    enabled: Boolean(user),
  });

  const { data: txData } = useQuery({
    queryKey: ['wallet-tx'],
    queryFn: () => apiFetch('/wallet/transactions'),
    enabled: Boolean(user),
  });

  const withdraw = async () => {
    try {
      await apiFetch('/payouts', {
        method: 'POST',
        body: JSON.stringify({ amount: Number(amount), destination }),
      });
      Alert.alert('Withdrawal Requested', 'Your payout request has been queued for Finance Admin review.');
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-tx'] });
    } catch (err: any) {
      Alert.alert('Withdrawal Error', err.message);
    }
  };

  const b = data?.balances || { available: 0, pending: 0, paid: 0, held: 0, reversed: 0 };

  return (
    <View style={styles.root}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Ionicons name="wallet" size={22} color={COLORS.success} />
          <Text style={styles.title}>Creator Cash Wallet</Text>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.lbl}>Available Balance</Text>
          <Text style={styles.avail}>₹{b.available.toLocaleString()}</Text>
          <View style={styles.grid}>
            <Text style={styles.sub}>Pending: ₹{b.pending.toLocaleString()}</Text>
            <Text style={styles.sub}>Paid: ₹{b.paid.toLocaleString()}</Text>
            <Text style={styles.sub}>Held: ₹{b.held.toLocaleString()}</Text>
            <Text style={styles.sub}>KYC: {data?.kycStatus || 'NOT_SUBMITTED'}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Request Withdrawal</Text>
          <TextInput style={styles.input} value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="Amount (INR)" placeholderTextColor={COLORS.textSecondary} />
          <TextInput style={styles.input} value={destination} onChangeText={setDestination} placeholder="UPI ID or Bank Account" placeholderTextColor={COLORS.textSecondary} />
          <TouchableOpacity style={styles.btn} onPress={withdraw}>
            <Text style={styles.btnText}>Request Payout</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Immutable Wallet Ledger</Text>
        {(txData?.items || []).map((tx: any) => (
          <View key={tx.id} style={styles.txRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: COLORS.text, fontWeight: '700', fontSize: 13 }}>{tx.reason}</Text>
              <Text style={{ color: COLORS.textSecondary, fontSize: 11 }}>{tx.bucket} • {new Date(tx.createdAt).toLocaleDateString()}</Text>
            </View>
            <Text style={{ color: tx.entryType === 'CREDIT' ? COLORS.success : COLORS.pink, fontWeight: '800' }}>
              {tx.entryType === 'CREDIT' ? '+' : '-'}₹{tx.amount}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingBottom: 36 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  title: { color: COLORS.text, fontSize: 20, fontWeight: '800' },
  balanceCard: { backgroundColor: COLORS.card, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 14 },
  lbl: { color: COLORS.textSecondary, fontSize: 12 },
  avail: { color: COLORS.success, fontSize: 32, fontWeight: '900', marginVertical: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  sub: { color: COLORS.textSecondary, fontSize: 12, width: '45%' },
  card: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 16, gap: 10 },
  cardTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700' },
  input: { backgroundColor: COLORS.bgSecondary, color: COLORS.text, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: COLORS.cardBorder },
  btn: { backgroundColor: COLORS.purple, paddingVertical: 13, borderRadius: 10, alignItems: 'center' },
  btnText: { color: COLORS.text, fontWeight: '800' },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.card, padding: 12, borderRadius: 12, marginBottom: 8 },
});
