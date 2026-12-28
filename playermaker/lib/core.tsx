import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }
);

export const c = { bg: '#050706', card: '#131815', line: '#26302A', neon: '#39FF6A', text: '#F2F7F3', dim: '#8FA096' };

// Zelfde formule als level_for() in schema.sql
export function levelInfo(xp: number) {
  let level = 1, rest = xp;
  const need = (l: number) => Math.floor(100 * Math.pow(l, 1.5));
  while (rest >= need(level)) { rest -= need(level); level++; }
  const ranks = ['Beginner', 'Amateur', 'Gevorderde amateur', 'Semi-professional', 'Professional', 'Elite'];
  return { level, rest, need: need(level), rank: ranks[Math.min(5, Math.floor(level / 10))] };
}

export function useLoad<T>(fn: () => PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    const r = await fn();
    setError(r.error?.message ?? '');
    if (!r.error) setData(r.data as T);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  return { data, error, load };
}

export const Screen = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <SafeAreaView edges={['top']} style={s.screen}>
    <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>{title}</Text>{children}
    </ScrollView>
  </SafeAreaView>
);
export const Card = ({ children }: { children: React.ReactNode }) => <View style={s.card}>{children}</View>;
export const T = ({ children, dim, big }: { children: React.ReactNode; dim?: boolean; big?: boolean }) => (
  <Text style={{ color: dim ? c.dim : c.text, fontSize: big ? 18 : 15, fontWeight: big ? '700' : '400' }}>{children}</Text>
);
export const Button = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.btn, pressed && { opacity: 0.7 }]}>
    <Text style={s.btnText}>{label}</Text>
  </Pressable>
);
export const Bar = ({ value }: { value: number }) => (
  <View style={s.track}><View style={[s.fill, { width: `${Math.min(100, value * 100)}%` }]} /></View>
);
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.bg },
  title: { color: c.text, fontSize: 30, fontWeight: '900', fontStyle: 'italic' },
  card: { backgroundColor: c.card, borderRadius: 16, borderWidth: 1, borderColor: c.line, padding: 16, gap: 8 },
  btn: { backgroundColor: c.neon, borderRadius: 12, padding: 14, alignItems: 'center' },
  btnText: { color: c.bg, fontWeight: '800' },
  track: { height: 10, backgroundColor: c.line, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, backgroundColor: c.neon },
});
