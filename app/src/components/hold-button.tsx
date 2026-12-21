import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, fonts, gradients, radius } from '@/lib/theme';

const HOLD_MS = 1600;

/**
 * "Je m'engage": you keep your finger on it while the sun fills the button. Letting go early empties it.
 * A promise you hold for 1.6 s weighs more than a tap.
 */
export function HoldButton({ label, onDone, onProgress }: { label: string; onDone: () => void; onProgress?: (held: boolean) => void }) {
  const fill = useSharedValue(0);
  const done = useRef(false);
  const ticks = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTicks = () => {
    if (ticks.current) clearInterval(ticks.current);
    ticks.current = null;
  };

  const finish = () => {
    if (done.current) return;
    done.current = true;
    stopTicks();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onDone();
  };

  const start = () => {
    if (done.current) return;
    onProgress?.(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Light taps while it fills: you feel it charging.
    ticks.current = setInterval(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft), 200);
    fill.value = withTiming(1, { duration: HOLD_MS * (1 - fill.value), easing: Easing.linear }, (finished) => {
      if (finished) runOnJS(finish)();
    });
  };

  const release = () => {
    if (done.current) return;
    stopTicks();
    onProgress?.(false);
    fill.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.cubic) });
  };

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <Pressable onPressIn={start} onPressOut={release} accessibilityRole="button" accessibilityHint="Maintiens appuyé">
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]}>
          <LinearGradient colors={gradients.sun} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.hint}>Maintiens appuyé</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.glass,
    paddingVertical: 20,
    alignItems: 'center',
    overflow: 'hidden',
  },
  fill: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  label: { color: colors.text, fontFamily: fonts.bold, fontSize: 18 },
  hint: { color: colors.textFaint, fontFamily: fonts.medium, fontSize: 13, textAlign: 'center', marginTop: 10 },
});
