import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MOODS, SOUNDS, type SoundId } from '@/lib/sounds';
import { colors, fonts, radius } from '@/lib/theme';
import { isSoundPreviewSupported, previewSound, stopSoundPreview } from '../../modules/debout-alarm';

/** The ringtones, grouped by mood. Choosing one plays it, so you hear what will wake you up. */
export function SoundPicker({ value, onChange }: { value: string | undefined; onChange: (id: SoundId) => void }) {
  const selected = value ?? 'default';

  // Leaving the screen stops the preview.
  useEffect(() => stopSoundPreview, []);

  const choose = (id: SoundId, file: string | null) => {
    Haptics.selectionAsync();
    onChange(id);
    if (file) previewSound(file);
    else stopSoundPreview();
  };

  return (
    <View style={{ gap: 14 }}>
      {MOODS.map((mood) => (
        <View key={mood} style={{ gap: 6 }}>
          <Text style={styles.mood}>{mood}</Text>
          {SOUNDS.filter((s) => s.mood === mood).map((sound) => {
            const on = sound.id === selected;
            return (
              <Pressable
                key={sound.id}
                onPress={() => choose(sound.id, sound.file)}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && styles.pressed]}>
                <View style={[styles.radio, on && styles.radioOn]} />
                <Text style={[styles.label, on && styles.labelOn]}>{sound.label}</Text>
                {on && isSoundPreviewSupported && sound.file && <Text style={styles.playing}>♪</Text>}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  mood: {
    color: colors.textFaint,
    fontFamily: fonts.semibold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginLeft: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  rowOn: { borderColor: colors.gold, backgroundColor: 'rgba(255,196,107,0.1)' },
  pressed: { transform: [{ scale: 0.98 }] },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.textFaint },
  radioOn: { borderColor: colors.gold, backgroundColor: colors.gold },
  label: { flex: 1, color: colors.textMuted, fontFamily: fonts.medium, fontSize: 16 },
  labelOn: { color: colors.text },
  playing: { color: colors.gold, fontFamily: fonts.semibold, fontSize: 18 },
});
