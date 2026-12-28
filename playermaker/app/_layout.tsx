import type { Session } from '@supabase/supabase-js';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert, TextInput } from 'react-native';
import { Button, c, Screen, supabase, T } from '../lib/core';

function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const run = async (p: PromiseLike<{ error: { message: string } | null }>, ok?: string) => {
    const { error } = await p;
    if (error) Alert.alert('Niet gelukt', error.message);
    else if (ok) Alert.alert(ok);
  };
  const input = (ph: string, v: string, set: (t: string) => void, secure = false) => (
    <TextInput placeholder={ph} placeholderTextColor={c.dim} value={v} onChangeText={set} secureTextEntry={secure}
      autoCapitalize="none" style={{ color: c.text, backgroundColor: c.card, padding: 14, borderRadius: 12 }} />
  );
  return (
    <Screen title="PlayerMaker">
      <T dim>Train, verdien XP en word elke week beter.</T>
      {input('E-mail', email, setEmail)}
      {input('Wachtwoord', password, setPassword, true)}
      <Button label="Inloggen" onPress={() => run(supabase.auth.signInWithPassword({ email, password }))} />
      {input('Gebruikersnaam (alleen bij registreren)', name, setName)}
      <Button label="Account maken" onPress={() => run(supabase.auth.signUp({ email, password, options: { data: { username: name } } }), 'Controleer je e-mail om je account te bevestigen.')} />
      <Button label="Stuur herstelmail" onPress={() => run(supabase.auth.resetPasswordForEmail(email), 'Herstelmail verstuurd.')} />
    </Screen>
  );
}

export default function Layout() {
  const [session, setSession] = useState<Session | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return (<><StatusBar style="light" />{session ? <Stack screenOptions={{ headerShown: false }} /> : <Auth />}</>);
}
