import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type TextStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { colors, fonts } from '@/lib/theme';

type Props = {
  text: string;
  /** Serif headline (default) or body text. */
  variant?: 'serif' | 'body';
  style?: StyleProp<TextStyle>;
  /** When the first word starts, in ms. */
  delay?: number;
  /** Time between two words, in ms. */
  stagger?: number;
};

const DURATION = 450;

/** Number of ms the reveal of `text` takes, to start what comes after it. */
export function revealDuration(text: string, stagger = 70) {
  return text.split(/\s+/).length * stagger + DURATION;
}

/** One word rising into place. A style animation (not a layout one), so the wrapping never moves. */
function Word({ word, delay, style }: { word: string; delay: number; style: StyleProp<TextStyle> }) {
  const shown = useSharedValue(0);
  useEffect(() => {
    shown.value = withDelay(delay, withTiming(1, { duration: DURATION, easing: Easing.out(Easing.cubic) }));
  }, [delay, shown]);
  const animated = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: (1 - shown.value) * 14 }],
  }));
  return <Animated.Text style={[style, animated]}>{word} </Animated.Text>;
}

/**
 * The onboarding's text: words rise one after the other, as if the app were talking to you.
 * Each word is its own view (nested texts can't animate), wrapped like a paragraph.
 * "\n" in the text forces a new line.
 */
export function RevealText({ text, variant = 'serif', style, delay = 0, stagger = 70 }: Props) {
  let index = 0;
  // French punctuation (« ? ! : ; » and guillemets) never starts or ends a line on its own.
  const glued = text.replace(/ ([?!:;»])/g, '\u00A0$1').replace(/« /g, '«\u00A0');
  const wordStyle = [variant === 'serif' ? styles.serif : styles.body, style];
  return (
    <View accessible accessibilityLabel={text.replace(/\n/g, ' ')}>
      {glued.split('\n').map((line, l) => (
        <View key={l} style={styles.line}>
          {line
            .split(' ')
            .filter(Boolean)
            .map((word, w) => (
              <Word key={w} word={word} delay={delay + index++ * stagger} style={wordStyle} />
            ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap' },
  serif: { color: colors.text, fontFamily: fonts.serif, fontSize: 44, lineHeight: 50, letterSpacing: -0.5 },
  body: { color: colors.textMuted, fontFamily: fonts.regular, fontSize: 17, lineHeight: 25 },
});
