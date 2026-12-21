import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mascot } from '@/components/mascot';
import { ProgressRing } from '@/components/progress-ring';
import { Serif } from '@/components/ui';
import { EXERCISE_LABELS } from '@/lib/exercises';
import { MASCOT_POSES } from '@/lib/mascot';
import { colors, fonts, gradients } from '@/lib/theme';
import { isRepCounterAvailable, RepCounterView, type Exercise } from '../../../modules/rep-counter';

/** The first try, during the onboarding: a few real reps counted by the camera, before any alarm or payment. */
export function TryChallenge({
  exercise,
  target,
  onDone,
  onSkip,
}: {
  exercise: Exercise;
  target: number;
  onDone: (reps: number) => void;
  onSkip: () => void;
}) {
  // Nobody touches the screen during push-ups: without this, the iPhone dims and locks.
  // (Errors ignored: some browsers have no wake lock, which only matters for the web preview.)
  useEffect(() => {
    activateKeepAwakeAsync('try').catch(() => {});
    return () => {
      deactivateKeepAwake('try').catch(() => {});
    };
  }, []);
  const insets = useSafeAreaInsets();
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const [bodyVisible, setBodyVisible] = useState(false);
  const label = EXERCISE_LABELS[exercise];

  // The same sunrise as the real challenge: the sky warms up with every rep.
  const dawn = useSharedValue(0);
  useEffect(() => {
    dawn.value = withTiming(count / target, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [count, target, dawn]);
  const dawnStyle = useAnimatedStyle(() => ({ opacity: dawn.value }));

  const onRep = (newCount: number) => {
    if (countRef.current >= target) return;
    countRef.current = newCount;
    setCount(newCount);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (newCount >= target) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => onDone(newCount), 600);
    }
  };

  return (
    <View style={styles.screen}>
      <LinearGradient colors={gradients.night} style={StyleSheet.absoluteFill} />
      <Animated.View style={[StyleSheet.absoluteFill, dawnStyle]} pointerEvents="none">
        <LinearGradient colors={gradients.dawn} style={StyleSheet.absoluteFill} />
      </Animated.View>

      {RepCounterView ? (
        <RepCounterView
          style={[StyleSheet.absoluteFill, { opacity: 0.55 }]}
          exercise={exercise}
          active
          onRep={(e) => onRep(e.nativeEvent.count)}
          onBodyVisibilityChange={(e) => setBodyVisible(e.nativeEvent.visible)}
        />
      ) : (
        <Pressable style={StyleSheet.absoluteFill} onPress={() => onRep(countRef.current + 1)} />
      )}

      <View style={styles.center} pointerEvents="none">
        <Text style={styles.title}>
          {target} {label.plural} pour essayer
        </Text>
        <ProgressRing progress={count / target} size={250} stroke={8}>
          <Animated.View key={count} entering={FadeIn.duration(250)} style={{ alignItems: 'center' }}>
            <Serif style={styles.count}>{count}</Serif>
            <Text style={styles.target}>sur {target}</Text>
          </Animated.View>
        </ProgressRing>
      </View>

      <View style={[styles.coach, { bottom: insets.bottom + 56 }]} pointerEvents="none">
        <Mascot source={exercise === 'squat' ? MASCOT_POSES.squat : MASCOT_POSES.pushup} size={110} idle="none" hopKey={count} />
      </View>

      <Text style={[styles.hint, { bottom: insets.bottom + 26 }]} pointerEvents="none">
        {!isRepCounterAvailable
          ? `Mode démo · touche l’écran à chaque ${label.singular}`
          : bodyVisible
            ? `L’IA compte tes ${label.plural}`
            : label.tip}
      </Text>

      <Pressable style={[styles.skip, { top: insets.top + 14 }]} onPress={onSkip} hitSlop={12} accessibilityRole="button">
        <Text style={styles.skipText}>Passer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 26, paddingBottom: 60 },
  title: { color: colors.text, fontFamily: fonts.semibold, fontSize: 18 },
  count: { fontSize: 130, lineHeight: 140, letterSpacing: -2 },
  target: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 17, marginTop: -8 },
  coach: { position: 'absolute', left: 14 },
  hint: {
    position: 'absolute',
    left: 24,
    right: 24,
    textAlign: 'center',
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  skip: { position: 'absolute', right: 22 },
  skipText: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 15 },
});
