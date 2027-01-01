import type { Session } from '@supabase/supabase-js';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Button, Screen, supabase, T } from '../lib/core';

export default function Layout() {
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState('');

  const start = async () => {
    setError('');
    const { data } = await supabase.auth.getSession();
    if (data.session) return setSession(data.session);
    const result = await supabase.auth.signInAnonymously();
    if (result.error) setError(result.error.message);
  };

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    start();
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      {session ? <Stack screenOptions={{ headerShown: false }} /> : (
        <Screen title="PlayerMaker">
          <T>{error || 'Laden...'}</T>
          {!!error && <Button label="Opnieuw proberen" onPress={start} />}
        </Screen>
      )}
    </>
  );
}
