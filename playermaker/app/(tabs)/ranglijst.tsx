import { Card, levelInfo, Screen, supabase, T, useLoad } from '../../lib/core';

type Row = { pos: number; username: string; xp: number; me: boolean };

export default function Ranglijst() {
  const { data, error } = useLoad<Row[]>(() => supabase.rpc('leaderboard'));
  return (
    <Screen title="Ranglijst">
      {!!error && <T>Laden mislukt: {error}</T>}
      {data?.map(r => (
        <Card key={`${r.pos}-${r.username}`}>
          <T big>{r.pos}. {r.username}{r.me ? ' (jij)' : ''}</T>
          <T dim>Level {levelInfo(r.xp).level}, {r.xp} XP</T>
        </Card>
      ))}
    </Screen>
  );
}
