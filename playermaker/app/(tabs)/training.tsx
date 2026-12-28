import { useState } from 'react';
import { Alert } from 'react-native';
import { Button, Card, Screen, supabase, T, useLoad } from '../../lib/core';

type Ex = { id: number; name: string; category: string; description: string; stars: number; minutes: number; xp: number; coins: number };

export default function Training() {
  const { data, error } = useLoad<Ex[]>(() => supabase.from('exercises').select('*').order('category'));
  const [open, setOpen] = useState<number | null>(null);
  const finish = async (id: number) => {
    const { error } = await supabase.rpc('complete_exercise', { p_exercise: id });
    Alert.alert(error ? 'Niet opgeslagen' : 'Goed gedaan', error?.message ?? 'XP en coins zijn bijgeschreven.');
  };
  return (
    <Screen title="Training">
      {!!error && <T>Laden mislukt: {error}</T>}
      {data?.map(e => (
        <Card key={e.id}>
          <T big>{e.name}</T>
          <T dim>{e.category}, {e.stars} van 10 sterren, {e.minutes} min, {e.xp} XP, {e.coins} coins</T>
          {open === e.id && <><T>{e.description}</T><Button label="Oefening afronden" onPress={() => finish(e.id)} /></>}
          {open !== e.id && <Button label="Bekijk uitleg" onPress={() => setOpen(e.id)} />}
        </Card>
      ))}
    </Screen>
  );
}
