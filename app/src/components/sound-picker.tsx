import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SOUND_GROUPS, type SoundId } from '@/lib/sounds';
import { colors, fonts, radius } from '@/lib/theme';

/** The 8 alarm sounds by mood. Touching one picks it and plays it (even in silent mode). */
export function SoundPicker({ value, onChange }: { value: SoundId; onChange: (id: SoundId) => void }) {
  const player = useAudioPlayer(null);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  const pick = (id: SoundId, file: number) => {
    Haptics.selectionAsync();
    onChange(id);
    try {
      player.replace(file);
      player.seekTo(0);
      player.play();
    } catch {
      // No sound in this environment: the choice still counts.
    }
  };

  return (
    <View style={{ gap: 16 }}>
      {SOUND_GROUPS.map((group) => (
        <View key={group.title} style={{ gap: 8 }}>
          <Text style={styles.group}>{group.title}</Text>
          <View style={styles.row}>
            {group.sounds.map((sound) => {
              const selected = sound.id === value;
              return (
                <Pressable
                  key={sound.id}
                  onPress={() => pick(sound.id, sound.file)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}>
                  <Text style={[styles.label, selected && styles.labelSelected]}>
                    {selected ? '♪ ' : ''}
                    {sound.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { color: colors.textMuted, fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  chipSelected: { backgroundColor: colors.text, borderColor: colors.text },
  pressed: { transform: [{ scale: 0.96 }] },
  label: { color: colors.text, fontFamily: fonts.semibold, fontSize: 15 },
  labelSelected: { color: colors.night },
});
