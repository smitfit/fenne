import { Bar, Card, levelInfo, Screen, supabase, T, useLoad } from '../../lib/core';

type Profile = { username: string; xp: number; coins: number };
type Done = { id: number; done_on: string; exercises: { name: string } };

export default function Home() {
  const p = useLoad<Profile>(() => supabase.rpc('my_profile').single());
  const h = useLoad<Done[]>(() => supabase.from('completions').select('id, done_on, exercises(name)').order('id', { ascending: false }).limit(5));
  const l = levelInfo(p.data?.xp ?? 0);
  return (
    <Screen title={p.data?.username ?? 'PlayerMaker'}>
      {!!p.error && <T>Laden mislukt: {p.error}</T>}
      <Card>
        <T big>Level {l.level}, {l.rank}</T>
        <Bar value={l.rest / l.need} />
        <T dim>{l.rest} van {l.need} XP. {p.data?.coins ?? 0} coins.</T>
      </Card>
      <Card>
        <T big>Laatste trainingen</T>
        {h.data?.length ? h.data.map(d => <T key={d.id}>{d.exercises.name} ({d.done_on})</T>) : <T dim>Rond je eerste oefening af bij Training.</T>}
      </Card>
    </Screen>
  );
}
