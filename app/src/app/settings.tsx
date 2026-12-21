import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Aurora } from '@/components/aurora';
import { ChoiceRow } from '@/components/choice-row';
import { ExerciseChoice } from '@/components/exercise-choice';
import { SoundPicker } from '@/components/sound-picker';
import { TimeStepper } from '@/components/time-stepper';
import { Body, Eyebrow, GhostButton, Glass, Label, PrimaryButton, Serif } from '@/components/ui';
import { cancelAlarms, getAlarmStatus, requestAlarmPermissionAsync, scheduleAlarms, type AlarmStatus } from '@/lib/alarm';
import { PRIVACY_URL, SUPPORT_URL, TERMS_URL } from '@/lib/links';
import { endGoodnight } from '@/lib/sleep';
import { deleteAccount } from '@/lib/supabase';
import { REP_OPTIONS } from '@/lib/exercises';
import { soundFor } from '@/lib/sounds';
import { bedtimeFor } from '@/lib/alarm';
import { clearLocalData, DEFAULT_SETTINGS, getSettings, saveSettings, SLEEP_GOAL_OPTIONS, type Settings } from '@/lib/storage';
import { colors, fonts } from '@/lib/theme';

export default function SettingsScreen() {
  const [settings, setSettings] = useState<Settings>(() => getSettings() ?? DEFAULT_SETTINGS);
  const [status, setStatus] = useState<AlarmStatus | null>(null);
  const [testPlanned, setTestPlanned] = useState(false);
  const [soundsOpen, setSoundsOpen] = useState(false);
  const scheduleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshStatus = (next: Settings) => getAlarmStatus(next).then(setStatus);

  useEffect(() => {
    refreshStatus(settings);
    return () => {
      if (scheduleTimer.current) clearTimeout(scheduleTimer.current);
    };
    // Only on open: later refreshes follow each re-plan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
    // The time wheel fires on every tick: re-plan the alarms once it stops.
    if (scheduleTimer.current) clearTimeout(scheduleTimer.current);
    scheduleTimer.current = setTimeout(async () => {
      await scheduleAlarms(next);
      refreshStatus(next);
    }, 600);
  };

  const confirmDelete = () =>
    Alert.alert(
      'Supprimer ton compte ?',
      'Ton pseudo, tes séances, ta série et ta place dans la ligue seront effacés pour de bon. Ton abonnement éventuel se résilie dans les réglages Apple.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount();
            } catch {
              Alert.alert('Suppression impossible', 'Vérifie ta connexion et réessaie.');
              return;
            }
            await cancelAlarms();
            endGoodnight();
            clearLocalData();
            router.replace('/onboarding');
          },
        },
      ]
    );

  const testAlarm = async () => {
    await scheduleAlarms(settings, new Date(Date.now() + 60_000));
    setTestPlanned(true);
    refreshStatus(settings);
  };

  return (
    <View style={styles.screen}>
      <Aurora warmth={0.2} />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <Serif>Réglages</Serif>

          <Glass style={{ gap: 18 }}>
            <View style={styles.row}>
              <Label>Réveil activé</Label>
              <Switch
                value={settings.enabled}
                onValueChange={(enabled) => update({ enabled })}
                trackColor={{ true: colors.sun, false: 'rgba(255,255,255,0.2)' }}
              />
            </View>
            <TimeStepper hour={settings.hour} minute={settings.minute} onChange={(hour, minute) => update({ hour, minute })} />
          </Glass>

          <Eyebrow>Le défi</Eyebrow>
          <ExerciseChoice value={settings.exercise} onChange={(exercise) => update({ exercise })} />
          <ChoiceRow
            value={settings.reps}
            onChange={(reps) => update({ reps })}
            options={REP_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
          />

          <Eyebrow>La sonnerie</Eyebrow>
          <Pressable onPress={() => setSoundsOpen(!soundsOpen)} accessibilityRole="button">
            <Glass style={styles.row}>
              <Label>{soundFor(settings.sound).label}</Label>
              <Text style={styles.chevron}>{soundsOpen ? 'Fermer' : 'Changer'}</Text>
            </Glass>
          </Pressable>
          {soundsOpen && <SoundPicker value={settings.sound} onChange={(sound) => update({ sound })} />}

          <Eyebrow>Le soir et après le réveil</Eyebrow>
          <Glass style={{ gap: 16 }}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Label>Rappel du coucher</Label>
                <Body>
                  {(() => {
                    const b = bedtimeFor(settings);
                    return `Chaque soir à ${String(b.hour).padStart(2, '0')}:${String(b.minute).padStart(2, '0')}`;
                  })()}
                </Body>
              </View>
              <Switch
                value={settings.bedtimeReminder !== false}
                onValueChange={(bedtimeReminder) => update({ bedtimeReminder })}
                trackColor={{ true: colors.sun, false: 'rgba(255,255,255,0.2)' }}
              />
            </View>
            <ChoiceRow
              value={settings.sleepGoalMinutes ?? DEFAULT_SETTINGS.sleepGoalMinutes!}
              onChange={(sleepGoalMinutes) => update({ sleepGoalMinutes })}
              options={SLEEP_GOAL_OPTIONS.map((m) => ({
                value: m,
                label: `${Math.floor(m / 60)}h${m % 60 ? String(m % 60) : ''}`,
              }))}
            />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Label>« Toujours debout ? »</Label>
                <Body>Une sonnerie 5 min après le défi, au cas où tu te recouches.</Body>
              </View>
              <Switch
                value={settings.wakeCheck !== false}
                onValueChange={(wakeCheck) => update({ wakeCheck })}
                trackColor={{ true: colors.sun, false: 'rgba(255,255,255,0.2)' }}
              />
            </View>
          </Glass>

          <Eyebrow>Vérifier le réveil</Eyebrow>
          <Glass style={{ gap: 10 }}>
            <Label>
              {status?.mode === 'alarmkit'
                ? 'Réveil iOS ✓ (sonne même en silencieux)'
                : status?.mode === 'notifications'
                  ? 'Notifications seulement ⚠︎'
                  : 'Aucun réveil programmé'}
            </Label>
            <Body>{status ? `${status.planned} sonnerie${status.planned > 1 ? 's' : ''} programmée${status.planned > 1 ? 's' : ''}.` : '…'}</Body>
            {status?.problem && <Body style={{ color: colors.gold }}>{status.problem}</Body>}
            {status?.mode === 'notifications' && (
              <Body>En mode notifications, le mode silencieux coupe le son.</Body>
            )}
            {status?.fix === 'request' && (
              <GhostButton
                label="Autoriser le réveil iOS"
                onPress={async () => {
                  await requestAlarmPermissionAsync();
                  await scheduleAlarms(settings);
                  refreshStatus(settings);
                }}
              />
            )}
            {status?.fix === 'settings' && <GhostButton label="Ouvrir les réglages de l’iPhone" onPress={() => Linking.openSettings()} />}
            <GhostButton
              label={testPlanned ? 'Test prévu dans 1 minute : verrouille ton téléphone' : 'Tester le réveil dans 1 minute'}
              onPress={testAlarm}
            />
          </Glass>

          <PrimaryButton label="Terminé" onPress={() => router.back()} style={{ marginTop: 20 }} />

          <View style={styles.footer}>
            <Text style={styles.footerLink} onPress={() => Linking.openURL(SUPPORT_URL)}>
              Aide
            </Text>
            <Text style={styles.footerLink} onPress={() => Linking.openURL(TERMS_URL)}>
              Conditions
            </Text>
            <Text style={styles.footerLink} onPress={() => Linking.openURL(PRIVACY_URL)}>
              Confidentialité
            </Text>
          </View>
          <Pressable onPress={confirmDelete} hitSlop={8} style={{ alignSelf: 'center' }}>
            <Text style={styles.delete}>Supprimer mon compte</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  content: { padding: 22, gap: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chevron: { color: colors.gold, fontFamily: fonts.medium, fontSize: 15 },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 8 },
  footerLink: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 14, textDecorationLine: 'underline' },
  delete: { color: colors.rose, fontFamily: fonts.medium, fontSize: 14, paddingVertical: 8 },
});
