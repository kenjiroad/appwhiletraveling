import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, fonts, gradients, radius } from '@/lib/theme';

const HOLD_MS = 1600;

/**
 * "Je m'engage": hold the button while the sun fills it. Letting go too early empties it again.
 * A small, deliberate effort, so the promise feels made (`onHolding` lets the marmot get up meanwhile).
 */
export function HoldToCommit({ onCommit, onHolding }: { onCommit: () => void; onHolding?: (holding: boolean) => void }) {
  const fill = useSharedValue(0);
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ticks = useRef<ReturnType<typeof setInterval> | null>(null);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    if (ticks.current) clearInterval(ticks.current);
    timer.current = null;
    ticks.current = null;
  };
  useEffect(() => clear, []);

  const start = () => {
    if (done) return;
    onHolding?.(true);
    fill.value = withTiming(1, { duration: HOLD_MS, easing: Easing.inOut(Easing.quad) });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    ticks.current = setInterval(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 320);
    timer.current = setTimeout(() => {
      clear();
      setDone(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onCommit();
    }, HOLD_MS);
  };

  const release = () => {
    if (done) return;
    clear();
    onHolding?.(false);
    fill.value = withTiming(0, { duration: 260, easing: Easing.out(Easing.quad) });
  };

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <Pressable
      onPressIn={start}
      onPressOut={release}
      accessibilityRole="button"
      accessibilityLabel="Maintiens pour t’engager"
      accessibilityHint="Garde le doigt appuyé une seconde et demie"
      onAccessibilityTap={() => {
        // VoiceOver users can't hold: a double tap commits.
        setDone(true);
        onCommit();
      }}
      style={styles.track}>
      <Animated.View style={[styles.fill, fillStyle]}>
        <LinearGradient colors={gradients.sun} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <View style={styles.labelWrap} pointerEvents="none">
        <Text style={styles.label}>{done ? 'Engagé ✓' : 'Maintiens pour t’engager'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 62,
    borderRadius: radius.pill,
    backgroundColor: colors.glass,
    borderColor: 'rgba(255,196,107,0.5)',
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  labelWrap: { alignItems: 'center' },
  label: { color: colors.text, fontFamily: fonts.semibold, fontSize: 17 },
});
