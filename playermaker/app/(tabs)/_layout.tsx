import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { c } from '../../lib/core';

const tabs = [['index', 'Home', 'home'], ['training', 'Training', 'football'], ['uitdagingen', 'Uitdagingen', 'flash'], ['ranglijst', 'Ranglijst', 'trophy'], ['profiel', 'Profiel', 'person']] as const;

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.neon, tabBarInactiveTintColor: c.dim, tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line } }}>
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color, size }) => <Ionicons name={icon} color={color} size={size} /> }} />
      ))}
    </Tabs>
  );
}
