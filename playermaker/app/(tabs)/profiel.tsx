import { Button, Card, Screen, supabase, T, useLoad } from '../../lib/core';

export default function Profiel() {
  const p = useLoad<{ username: string; xp: number; coins: number; total: number }>(() => supabase.rpc('my_profile').single());
  return (
    <Screen title="Profiel">
      <Card>
        <T big>{p.data?.username ?? ''}</T>
        <T>Voltooide oefeningen: {p.data?.total ?? 0}</T>
        <T>Totaal XP: {p.data?.xp ?? 0}</T>
        <T>Coins: {p.data?.coins ?? 0}</T>
      </Card>
      <Button label="Uitloggen" onPress={() => supabase.auth.signOut()} />
    </Screen>
  );
}
