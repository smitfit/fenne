import { Alert } from 'react-native';
import { Bar, Button, Card, Screen, supabase, T, useLoad } from '../../lib/core';

type Ch = { kind: string; title: string; progress: number; target: number; xp: number; coins: number; claimed: boolean };

export default function Uitdagingen() {
  const { data, error, load } = useLoad<Ch[]>(() => supabase.rpc('my_challenges'));
  const claim = async (kind: string) => {
    const { error } = await supabase.rpc('claim_challenge', { p_kind: kind });
    if (error) Alert.alert('Niet gelukt', error.message);
    load();
  };
  return (
    <Screen title="Uitdagingen">
      {!!error && <T>Laden mislukt: {error}</T>}
      {data?.map(x => (
        <Card key={x.kind}>
          <T big>{x.title}</T>
          <Bar value={x.progress / x.target} />
          <T dim>{Math.min(x.progress, x.target)} van {x.target}. Beloning: {x.xp} XP, {x.coins} coins.</T>
          {x.claimed ? <T>Opgehaald</T> : x.progress >= x.target && <Button label="Haal beloning op" onPress={() => claim(x.kind)} />}
        </Card>
      ))}
    </Screen>
  );
}
