import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { colors, fonts, radius } from '@/lib/theme';

/** Onboarding answers, one per line. `selected` holds one value, or several for a multiple choice. */
export function ChoiceList<T extends string | number>({
  options,
  selected,
  onToggle,
}: {
  options: { value: T; label: string }[];
  selected: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <View style={{ gap: 10 }}>
      {options.map((option, i) => {
        const on = selected.includes(option.value);
        return (
          <Animated.View key={String(option.value)} entering={FadeInDown.delay(160 + i * 60).duration(420)}>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                onToggle(option.value);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && styles.pressed]}>
              <Text style={[styles.label, on && styles.labelOn]}>{option.label}</Text>
              <View style={[styles.check, on && styles.checkOn]}>{on && <Text style={styles.tick}>✓</Text>}</View>
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 20,
    paddingVertical: 17,
  },
  rowOn: { borderColor: colors.gold, backgroundColor: 'rgba(255,196,107,0.1)' },
  pressed: { transform: [{ scale: 0.98 }] },
  label: { flex: 1, color: colors.textMuted, fontFamily: fonts.medium, fontSize: 17 },
  labelOn: { color: colors.text },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.textFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { borderColor: colors.gold, backgroundColor: colors.gold },
  tick: { color: colors.onSun, fontFamily: fonts.bold, fontSize: 13, marginTop: -1 },
});
