import { Tabs } from 'expo-router';

import { PillTabBar } from '@/components/pill-tab-bar';

// Freemium (16/12/2026): the tabs are always open. The alarm and the push-ups are free; the Pro parts
// (full league, squats, night marmot) show their own lock and lead to the paywall.
export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => <PillTabBar />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="league" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
