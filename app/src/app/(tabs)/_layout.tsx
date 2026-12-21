import { Redirect, Tabs } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { PillTabBar } from '@/components/pill-tab-bar';
import { cancelAlarms } from '@/lib/alarm';
import { mustSubscribe, useProStatus } from '@/lib/purchases';
import { getSettings } from '@/lib/storage';
import { colors } from '@/lib/theme';

// Build 6 (21/12/2026): after the onboarding, new users need the free week or a subscription. Early users
// (before build 6) keep the freemium: their tabs are always open, and the Pro parts show their own lock.
export default function TabLayout() {
  const pro = useProStatus();
  const onboarded = getSettings() != null;
  const locked = onboarded && mustSubscribe();

  // No subscription any more (free week cancelled, payment stopped…): the alarm stops ringing until you come back.
  useEffect(() => {
    if (locked && pro === false) cancelAlarms();
  }, [locked, pro]);

  if (locked && pro === null) return <View style={{ flex: 1, backgroundColor: colors.night }} />;
  if (locked && pro === false) return <Redirect href="/paywall" />;

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => <PillTabBar />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="league" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
