import * as Haptics from "expo-haptics";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import * as StoreReview from "expo-store-review";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutUp,
  ZoomIn,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { Aurora } from "@/components/aurora";
import { ChoiceRow } from "@/components/choice-row";
import { ExerciseChoice } from "@/components/exercise-choice";
import { HoldButton } from "@/components/hold-button";
import { Mascot } from "@/components/mascot";
import { ProgressRing } from "@/components/progress-ring";
import { RevealText, revealDuration } from "@/components/reveal-text";
import { SoundPicker } from "@/components/sound-picker";
import { TimeStepper } from "@/components/time-stepper";
import { Body, Eyebrow, Glass, Label, PrimaryButton } from "@/components/ui";
import { requestAlarmPermissionAsync, scheduleAlarms } from "@/lib/alarm";
import { EXERCISE_LABELS, formatTime, REP_OPTIONS } from "@/lib/exercises";
import { MASCOT_LEVELS, MASCOT_POSES } from "@/lib/mascot";
import { rankFor, xpFrom } from "@/lib/progress";
import { mustSubscribe } from "@/lib/purchases";
import { DEFAULT_SOUND, soundName } from "@/lib/sounds";
import {
  DEFAULT_SETTINGS,
  saveSettings,
  setSubscriptionAccess,
  type Settings,
} from "@/lib/storage";
import { syncNow } from "@/lib/sync";
import { colors, fonts, radius } from "@/lib/theme";
import {
  isRepCounterAvailable,
  RepCounterView,
  requestCameraPermissionAsync,
} from "../../modules/rep-counter";

// Build 6 (21/12/2026). The ideas come from studying BedOut's onboarding (docs/29): name the problem, ask,
// reflect the answers back with a real calculation, let people TRY the push-ups before paying, ask for a
// rating right after that first win, pick the alarm sound, commit, see the plan, then the paywall.
// Texts, design and mascot are Debout's own.
const STEPS = [
  "hook",
  "snooze",
  "name",
  "hello",
  "snoozes",
  "inBed",
  "goals",
  "mirror",
  "how",
  "time",
  "challenge",
  "tryIntro",
  "try",
  "win",
  "permissions",
  "sound",
  "commit",
  "plan",
] as const;
type Step = (typeof STEPS)[number];

/** Steps without the "Continuer" button: a tap anywhere, a choice, or their own button moves on. */
const SELF_ADVANCING: Step[] = [
  "hook",
  "snooze",
  "snoozes",
  "inBed",
  "try",
  "commit",
];

// The iPhone's snooze lasts 9 minutes: that's what each "encore" costs.
const SNOOZE_MINUTES = 9;
const SNOOZE_OPTIONS = [
  { label: "Jamais", times: 0 },
  { label: "1 fois", times: 1 },
  { label: "2 ou 3 fois", times: 2.5 },
  { label: "4 fois ou plus", times: 4 },
];
// Minutes in bed after the alarm: the middle of each range.
const IN_BED_OPTIONS = [
  { label: "Moins de 5 minutes", minutes: 2 },
  { label: "5 à 15 minutes", minutes: 10 },
  { label: "15 à 30 minutes", minutes: 22 },
  { label: "Plus de 30 minutes", minutes: 40 },
];
const GOALS = [
  "Être à l’heure",
  "Faire du sport",
  "Avoir plus d’énergie",
  "Lâcher mon téléphone au réveil",
  "Avoir du temps pour moi",
  "Être fier de moi",
];
const MAX_GOALS = 3;
/** Reps of the try-out: enough to feel it work, short enough to do in pyjamas. */
const TRY_REPS = 5;
/** The plan shows the marmot's real level after this many mornings, with the app's own XP rules. */
const PLAN_DAYS = 21;

const enter = (i: number, base = 0) =>
  FadeInDown.delay(base + 80 + i * 110).duration(550);

export default function OnboardingScreen() {
  // Preview, opened by a long press on the Settings title (to test build 6 on a phone that already uses
  // Debout): the same screens, but nothing is saved and the phone keeps its access. Swipe back to leave.
  const { apercu } = useLocalSearchParams<{ apercu?: string }>();
  const preview = apercu === "1";
  const navigation = useNavigation();
  useEffect(() => {
    if (preview) navigation.setOptions({ gestureEnabled: true });
  }, [navigation, preview]);
  const [step, setStep] = useState<Step>("hook");
  const [settings, setSettings] = useState<Settings>({
    ...DEFAULT_SETTINGS,
    sound: DEFAULT_SOUND,
  });
  const [snoozes, setSnoozes] = useState<number | null>(null);
  const [inBed, setInBed] = useState<number | null>(null);
  const [goals, setGoals] = useState<string[]>([]);
  const [tried, setTried] = useState(false);
  const [holding, setHolding] = useState(false);
  const stepIndex = STEPS.indexOf(step);
  const name = settings.name?.trim() || "toi";
  const label = EXERCISE_LABELS[settings.exercise];
  const time = formatTime(settings.hour, settings.minute);

  const go = (target: Step) => setStep(target);
  const next = () =>
    stepIndex < STEPS.length - 1 ? go(STEPS[stepIndex + 1]) : finish();
  const back = () => {
    if (stepIndex === 0) return;
    // Never land back on the live camera or the victory: back from there means "before the try".
    const previous = STEPS[stepIndex - 1];
    go(
      previous === "try" || previous === "win"
        ? "tryIntro"
        : previous === "hello"
          ? "name"
          : previous,
    );
  };

  const finish = async () => {
    if (preview) {
      // Nothing saved: just show the paywall a new user gets.
      router.replace("/paywall?apercu=1");
      return;
    }
    // From now on this phone is a paying user's: the paywall can't be closed (early users never get here).
    setSubscriptionAccess();
    saveSettings(settings);
    syncNow();
    router.replace("/");
    if (mustSubscribe()) return; // the tabs send straight to the paywall; alarms are planned once subscribed
    await scheduleAlarms(settings);
    // Demo mode (no RevenueCat key): show the paywall anyway, so it can be tried.
    router.push("/paywall");
  };

  const startTry = async () => {
    const granted = await requestCameraPermissionAsync();
    if (granted) return go("try");
    Alert.alert(
      "Caméra refusée",
      "Pas grave : tu essaieras demain matin. Tu pourras l’autoriser dans Réglages → Debout.",
    );
    go("permissions");
  };

  const askPermissions = async () => {
    await requestAlarmPermissionAsync();
    next();
  };

  // --- Full-screen steps -----------------------------------------------------------------------

  if (step === "hook" || step === "snooze") {
    return (
      <Pressable
        style={styles.screen}
        onPress={next}
        accessibilityRole="button"
        accessibilityHint="Touche pour continuer"
      >
        <SafeAreaView style={[styles.safe, styles.hookBody]}>
          <Animated.View
            key={step}
            exiting={FadeOutUp.duration(200)}
            style={{ gap: 22 }}
          >
            {step === "hook" ? (
              <>
                <RevealText text="Le problème, ce n’est pas ton réveil." />
                <RevealText
                  text="C’est le bouton Arrêter."
                  style={{ color: colors.gold }}
                  delay={revealDuration("Le problème, ce n’est pas ton réveil.") + 300}
                />
              </>
            ) : (
              <>
                <RevealText text="« Encore 9 minutes… »" />
                <RevealText
                  text="« Encore 9… »"
                  delay={900}
                  style={{ opacity: 0.7 }}
                />
                <RevealText
                  text="Et ta matinée est déjà partie."
                  style={{ color: colors.gold }}
                  delay={1900}
                />
              </>
            )}
          </Animated.View>
          <Animated.Text
            entering={FadeIn.delay(2600).duration(600)}
            style={styles.tapHint}
          >
            Touche l’écran pour continuer
          </Animated.Text>
        </SafeAreaView>
      </Pressable>
    );
  }

  if (step === "try") {
    return (
      <TryOut
        exercise={settings.exercise}
        onDone={() => {
          setTried(true);
          go("win");
        }}
        onSkip={() => go("permissions")}
      />
    );
  }

  // --- Regular steps ---------------------------------------------------------------------------

  const lostMinutes = Math.round(
    (snoozes ?? 0) * SNOOZE_MINUTES + (inBed ?? 0),
  );
  const lostHoursPerYear = Math.round((lostMinutes * 365) / 60);
  const lostDaysPerYear = Math.round(lostHoursPerYear / 24);
  const planXp = xpFrom(PLAN_DAYS * settings.reps, PLAN_DAYS);
  const planRank = rankFor(planXp);

  const button: { label: string; onPress: () => void } | null =
    SELF_ADVANCING.includes(step)
      ? null
      : step === "tryIntro"
        ? { label: "Autoriser la caméra et essayer", onPress: startTry }
        : step === "permissions"
          ? { label: "Autoriser", onPress: askPermissions }
          : step === "plan"
            ? { label: "Commencer", onPress: finish }
            : step === "name"
              ? {
                  label: "Continuer",
                  onPress: () => (settings.name?.trim() ? next() : undefined),
                }
              : step === "goals"
                ? {
                    label: goals.length ? "Continuer" : "Choisis au moins un",
                    onPress: () => (goals.length ? next() : undefined),
                  }
                : { label: "Continuer", onPress: next };

  return (
    <View style={styles.screen}>
      <Aurora warmth={stepIndex / (STEPS.length - 1)} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable
            onPress={back}
            hitSlop={12}
            style={styles.back}
            accessibilityLabel="Étape précédente"
          >
            <Text style={styles.backText}>‹</Text>
          </Pressable>
          <View style={styles.track}>
            <View
              style={[
                styles.trackFill,
                { width: `${((stepIndex + 1) / STEPS.length) * 100}%` },
              ]}
            />
          </View>
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            <Animated.View
              key={step}
              exiting={FadeOutUp.duration(200)}
              style={{ gap: 18 }}
            >
              {step === "name" && (
                <>
                  <Animated.View entering={enter(0)}>
                    <Mascot source={MASCOT_POSES.sleep} size={130} />
                  </Animated.View>
                  <RevealText text="Comment on t’appelle ?" delay={150} />
                  <Animated.View entering={enter(2)}>
                    <TextInput
                      value={settings.name ?? ""}
                      onChangeText={(value) =>
                        setSettings({ ...settings, name: value })
                      }
                      placeholder="Ton pseudo"
                      placeholderTextColor={colors.textFaint}
                      style={styles.input}
                      autoFocus
                      maxLength={16}
                      returnKeyType="next"
                      onSubmitEditing={() => settings.name?.trim() && next()}
                      keyboardAppearance="dark"
                    />
                  </Animated.View>
                  <Animated.View entering={enter(3)}>
                    <Body>C’est le nom que tes potes verront dans la ligue.</Body>
                  </Animated.View>
                </>
              )}

              {step === "hello" && (
                <>
                  <Animated.View
                    entering={ZoomIn.springify().mass(1).damping(14).stiffness(220)}
                  >
                    <Mascot source={MASCOT_POSES.wake} size={190} idle="bounce" />
                  </Animated.View>
                  <RevealText text={`Salut ${name} !`} delay={300} />
                  <RevealText
                    variant="body"
                    text="Je suis ta marmotte. Avant de te réveiller, parlons un peu de tes matins."
                    delay={800}
                  />
                </>
              )}

              {step === "snoozes" && (
                <Question
                  eyebrow="Tes matins · 1/3"
                  title="Le réveil sonne. Tu le repousses combien de fois ?"
                  options={SNOOZE_OPTIONS.map((o) => o.label)}
                  selected={SNOOZE_OPTIONS.findIndex((o) => o.times === snoozes)}
                  onPick={(i) => {
                    setSnoozes(SNOOZE_OPTIONS[i].times);
                    setTimeout(next, 250);
                  }}
                />
              )}

              {step === "inBed" && (
                <Question
                  eyebrow="Tes matins · 2/3"
                  title="Et après, tu restes au lit combien de temps ?"
                  options={IN_BED_OPTIONS.map((o) => o.label)}
                  selected={IN_BED_OPTIONS.findIndex((o) => o.minutes === inBed)}
                  onPick={(i) => {
                    setInBed(IN_BED_OPTIONS[i].minutes);
                    setTimeout(next, 250);
                  }}
                />
              )}

              {step === "goals" && (
                <>
                  <Animated.View entering={enter(0)}>
                    <Eyebrow>Tes matins · 3/3</Eyebrow>
                  </Animated.View>
                  <RevealText
                    text="Qu’est-ce que tu veux changer ?"
                    delay={100}
                    style={styles.questionTitle}
                  />
                  <Animated.View entering={enter(1, 300)}>
                    <Body>Jusqu’à {MAX_GOALS} choix.</Body>
                  </Animated.View>
                  <View style={{ gap: 10 }}>
                    {GOALS.map((goal, i) => {
                      const on = goals.includes(goal);
                      return (
                        <Animated.View key={goal} entering={enter(i, 400)}>
                          <Option
                            label={goal}
                            selected={on}
                            onPress={() =>
                              setGoals(
                                on
                                  ? goals.filter((g) => g !== goal)
                                  : goals.length < MAX_GOALS
                                    ? [...goals, goal]
                                    : goals,
                              )
                            }
                          />
                        </Animated.View>
                      );
                    })}
                  </View>
                </>
              )}

              {step === "mirror" && (
                <>
                  <Animated.View entering={enter(0)}>
                    <Eyebrow>{name}, on a fait le calcul</Eyebrow>
                  </Animated.View>
                  {lostMinutes >= 5 ? (
                    <>
                      <RevealText
                        text={`Chaque matin, tu perds environ ${lostMinutes} minutes.`}
                        delay={200}
                      />
                      <Animated.View entering={enter(2, 1200)}>
                        <Glass style={{ gap: 4 }}>
                          <Text style={styles.bigNumber}>
                            {lostHoursPerYear} heures
                          </Text>
                          <Body>
                            par an
                            {lostDaysPerYear >= 1
                              ? `, soit ${lostDaysPerYear} jour${lostDaysPerYear > 1 ? "s" : ""} entier${lostDaysPerYear > 1 ? "s" : ""}`
                              : ""}{" "}
                            entre le réveil et le moment où tu te lèves vraiment.
                          </Body>
                        </Glass>
                      </Animated.View>
                    </>
                  ) : (
                    <RevealText
                      text="Tu te lèves déjà vite. On va en faire une habitude solide."
                      delay={200}
                    />
                  )}
                  <Animated.View entering={enter(3, 1600)}>
                    <Body>
                      Ce n’est pas de la paresse : au réveil, le cerveau met du
                      temps à s’allumer. Bouger le corps l’aide à se réveiller.
                      C’est tout le principe de Debout.
                    </Body>
                  </Animated.View>
                </>
              )}

              {step === "how" && (
                <>
                  <RevealText text="Comment ça marche" delay={0} />
                  {[
                    ["⏰", "Le réveil sonne.", "Comme un vrai, même en silencieux."],
                    ["🚫", "Il ne s’arrête pas.", "« Arrêter » ne te donne que 2 minutes."],
                    [
                      "💪",
                      `Tes ${label.plural} l’arrêtent.`,
                      "La caméra les compte. Tout reste sur ton iPhone.",
                    ],
                  ].map(([icon, title, detail], i) => (
                    <Animated.View key={title} entering={enter(i, 500 + i * 250)}>
                      <Glass style={styles.howRow}>
                        <Text style={styles.howIcon}>{icon}</Text>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Label>{title}</Label>
                          <Body>{detail}</Body>
                        </View>
                      </Glass>
                    </Animated.View>
                  ))}
                </>
              )}

              {step === "time" && (
                <>
                  <Animated.View entering={enter(0)}>
                    <Eyebrow>Ton réveil</Eyebrow>
                  </Animated.View>
                  <RevealText text="Debout à quelle heure ?" delay={100} />
                  <Animated.View entering={enter(1, 300)}>
                    <Glass style={{ paddingVertical: 28 }}>
                      <TimeStepper
                        hour={settings.hour}
                        minute={settings.minute}
                        size={72}
                        onChange={(hour, minute) =>
                          setSettings({ ...settings, hour, minute })
                        }
                      />
                    </Glass>
                  </Animated.View>
                </>
              )}

              {step === "challenge" && (
                <>
                  <Animated.View entering={enter(0)}>
                    <Eyebrow>Ta mission du matin</Eyebrow>
                  </Animated.View>
                  <RevealText text="Qu’est-ce qui va te lever ?" delay={100} />
                  <Animated.View entering={enter(1, 300)} style={{ gap: 10 }}>
                    <ExerciseChoice
                      value={settings.exercise}
                      onChange={(exercise) =>
                        setSettings({ ...settings, exercise })
                      }
                    />
                    <ChoiceRow
                      value={settings.reps}
                      onChange={(reps) => setSettings({ ...settings, reps })}
                      options={REP_OPTIONS.map((n) => ({
                        value: n,
                        label: String(n),
                      }))}
                    />
                  </Animated.View>
                  <Animated.View entering={enter(2, 300)}>
                    <Body>
                      Chaque {label.singular} te rapporte de l’XP, et ta
                      marmotte évolue : huit niveaux, de la Marmotte à la
                      Légende.
                    </Body>
                  </Animated.View>
                </>
              )}

              {step === "tryIntro" && (
                <>
                  <Animated.View entering={enter(0)}>
                    <Mascot source={MASCOT_POSES.phone} size={150} />
                  </Animated.View>
                  <RevealText text={`On essaie ? Juste ${TRY_REPS}.`} delay={150} />
                  {[
                    label.tip,
                    "Recule jusqu’à ce que ton corps entier soit dans l’image.",
                    `Fais tes ${TRY_REPS} ${label.plural}. La caméra compte toute seule.`,
                  ].map((tip, i) => (
                    <Animated.View key={tip} entering={enter(i, 600)}>
                      <View style={styles.tip}>
                        <Text style={styles.tipNumber}>{i + 1}</Text>
                        <Body style={{ flex: 1, color: colors.text }}>
                          {tip}
                        </Body>
                      </View>
                    </Animated.View>
                  ))}
                  <Animated.View entering={enter(3, 600)}>
                    <Body style={{ fontSize: 14 }}>
                      Les images sont analysées sur ton iPhone : rien n’est
                      envoyé ni enregistré.
                    </Body>
                  </Animated.View>
                </>
              )}

              {step === "win" && (
                <Win
                  label={label.plural}
                  time={time}
                  reps={settings.reps}
                  tried={tried}
                />
              )}

              {step === "permissions" && (
                <>
                  <Animated.View entering={enter(0)}>
                    <Eyebrow>Pour que ça sonne vraiment</Eyebrow>
                  </Animated.View>
                  <RevealText
                    text="Demain matin, ton iPhone doit pouvoir te réveiller."
                    delay={100}
                  />
                  <Animated.View entering={enter(1, 700)}>
                    <Glass style={{ gap: 6 }}>
                      <Label>Réveil</Label>
                      <Body>
                        Pour sonner en plein écran comme l’app Horloge, même
                        en silencieux ou en mode Concentration.
                      </Body>
                    </Glass>
                  </Animated.View>
                  <Animated.View entering={enter(2, 700)}>
                    <Glass style={{ gap: 6 }}>
                      <Label>Notifications</Label>
                      <Body>
                        Pour te relancer si tu traînes, et te prévenir avant la
                        fin de ta semaine gratuite.
                      </Body>
                    </Glass>
                  </Animated.View>
                  <Animated.View entering={enter(3, 700)}>
                    <Body style={{ fontSize: 14 }}>
                      Pas de pub, pas de pistage. Jamais.
                    </Body>
                  </Animated.View>
                </>
              )}

              {step === "sound" && (
                <>
                  <Animated.View entering={enter(0)}>
                    <Eyebrow>Ta sonnerie</Eyebrow>
                  </Animated.View>
                  <RevealText
                    text="Avec quoi on te réveille ?"
                    delay={100}
                  />
                  <Animated.View entering={enter(1, 400)}>
                    <Body>Touche pour écouter.</Body>
                  </Animated.View>
                  <Animated.View entering={enter(2, 400)}>
                    <SoundPicker
                      value={settings.sound ?? DEFAULT_SOUND}
                      onChange={(sound) => setSettings({ ...settings, sound })}
                    />
                  </Animated.View>
                </>
              )}

              {step === "commit" && (
                <>
                  <Animated.View
                    entering={enter(0)}
                    style={{ alignItems: "center" }}
                  >
                    <Mascot
                      source={holding ? MASCOT_POSES.wake : MASCOT_POSES.sleep}
                      size={170}
                      idle={holding ? "bounce" : "breathe"}
                    />
                  </Animated.View>
                  <RevealText text={`${name}, tu t’engages ?`} delay={150} />
                  <Animated.View entering={enter(1, 500)}>
                    <Glass style={{ gap: 10 }}>
                      <Recap label="Réveil" value={`${time}, tous les jours`} />
                      <Recap
                        label="Mission"
                        value={`${settings.reps} ${label.plural}`}
                      />
                      <Recap label="Sonnerie" value={soundName(settings.sound)} />
                    </Glass>
                  </Animated.View>
                  <Animated.View entering={enter(2, 500)}>
                    <Body>
                      Demain, quand le réveil sonnera, tu te lèves et tu fais
                      tes {label.plural}. Même quand tu n’as pas envie.
                    </Body>
                  </Animated.View>
                  <Animated.View entering={enter(3, 500)}>
                    <HoldButton
                      label="Je m’engage"
                      onProgress={setHolding}
                      onDone={() => setTimeout(next, 500)}
                    />
                  </Animated.View>
                </>
              )}

              {step === "plan" && (
                <>
                  <Animated.View entering={enter(0)}>
                    <Eyebrow>Ton plan</Eyebrow>
                  </Animated.View>
                  <RevealText text="Demain matin, ça se passe comme ça." delay={100} />
                  <Animated.View entering={enter(1, 600)}>
                    <Glass style={{ gap: 14 }}>
                      {[
                        [time, "Le réveil sonne"],
                        ["Debout", `${settings.reps} ${label.plural}, comptées par la caméra`],
                        ["Et après", "Le réveil se tait. Ta journée commence."],
                      ].map(([when, what]) => (
                        <View key={when} style={styles.planRow}>
                          <Text style={styles.planWhen}>{when}</Text>
                          <Body style={{ flex: 1, color: colors.text }}>
                            {what}
                          </Body>
                        </View>
                      ))}
                    </Glass>
                  </Animated.View>
                  <Animated.View entering={enter(2, 900)}>
                    <Glass style={styles.evolution}>
                      <Mascot
                        source={MASCOT_LEVELS[planRank.index]}
                        size={84}
                        idle="float"
                      />
                      <View style={{ flex: 1, gap: 2 }}>
                        <Label>
                          Dans {PLAN_DAYS} matins : {planRank.rank.name}
                        </Label>
                        <Body style={{ fontSize: 14 }}>
                          Niveau {planRank.index + 1} sur 8, si tu fais tes{" "}
                          {settings.reps} {label.plural} chaque matin.
                        </Body>
                      </View>
                    </Glass>
                  </Animated.View>
                </>
              )}
            </Animated.View>
          </ScrollView>

          {button && (
            <PrimaryButton
              label={button.label}
              breathing={step === "plan" || step === "tryIntro"}
              onPress={button.onPress}
            />
          )}
          {step === "tryIntro" && (
            <Pressable
              onPress={() => go("permissions")}
              hitSlop={10}
              style={styles.skip}
            >
              <Text style={styles.skipText}>Passer l’essai</Text>
            </Pressable>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// --- Pieces --------------------------------------------------------------------------------------

function Option({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.option,
        selected && styles.optionSelected,
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

function Question({
  eyebrow,
  title,
  options,
  selected,
  onPick,
}: {
  eyebrow: string;
  title: string;
  options: string[];
  selected: number;
  onPick: (index: number) => void;
}) {
  return (
    <>
      <Animated.View entering={enter(0)}>
        <Eyebrow>{eyebrow}</Eyebrow>
      </Animated.View>
      <RevealText text={title} delay={100} style={styles.questionTitle} />
      <View style={{ gap: 10, marginTop: 6 }}>
        {options.map((option, i) => (
          <Animated.View
            key={option}
            entering={enter(i, revealDuration(title) - 200)}
          >
            <Option
              label={option}
              selected={i === selected}
              onPress={() => onPick(i)}
            />
          </Animated.View>
        ))}
      </View>
    </>
  );
}

function Recap({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.recap}>
      <Body>{label}</Body>
      <Label>{value}</Label>
    </View>
  );
}

/** The first win, before paying. Asks for a rating right then, when people feel proud (Apple decides if it shows). */
function Win({
  label,
  time,
  reps,
  tried,
}: {
  label: string;
  time: string;
  reps: number;
  tried: boolean;
}) {
  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (!tried) return;
    const id = setTimeout(async () => {
      try {
        if (await StoreReview.hasAction()) await StoreReview.requestReview();
      } catch {
        // No rating prompt here (simulator, web): nothing to do.
      }
    }, 1800);
    return () => clearTimeout(id);
  }, [tried]);

  return (
    <>
      <Animated.View
        entering={ZoomIn.springify().mass(1).damping(12).stiffness(200)}
        style={{ alignItems: "center" }}
      >
        <Mascot source={MASCOT_POSES.victory} size={200} idle="bounce" />
      </Animated.View>
      <RevealText text={`Mission réussie.`} delay={300} />
      <RevealText
        variant="body"
        text={`Tu viens de faire exactement ce qui arrêtera ton réveil. Demain à ${time}, ce sera ${reps} ${label}.`}
        delay={800}
      />
    </>
  );
}

/** The live try-out: the real camera counter, 5 reps, and a way out that's always visible. */
function TryOut({
  exercise,
  onDone,
  onSkip,
}: {
  exercise: Settings["exercise"];
  onDone: () => void;
  onSkip: () => void;
}) {
  // Nobody touches the screen during the reps: keep it on. Errors ignored (no wake lock in some browsers).
  useEffect(() => {
    activateKeepAwakeAsync("try-out").catch(() => {});
    return () => {
      deactivateKeepAwake("try-out").catch(() => {});
    };
  }, []);
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const [bodyVisible, setBodyVisible] = useState(false);
  const label = EXERCISE_LABELS[exercise];

  const onRep = (value: number) => {
    if (countRef.current >= TRY_REPS) return;
    countRef.current = value;
    setCount(value);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    if (value >= TRY_REPS) setTimeout(onDone, 500);
  };

  return (
    <View style={styles.screen}>
      {RepCounterView ? (
        <RepCounterView
          style={[StyleSheet.absoluteFill, { opacity: 0.6 }]}
          exercise={exercise}
          active
          onRep={(e) => onRep(e.nativeEvent.count)}
          onBodyVisibilityChange={(e) => setBodyVisible(e.nativeEvent.visible)}
        />
      ) : (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => onRep(countRef.current + 1)}
        />
      )}
      <SafeAreaView style={styles.tryLayer} pointerEvents="box-none">
        <Pressable
          onPress={onSkip}
          hitSlop={12}
          style={{ alignSelf: "flex-end" }}
        >
          <Text style={styles.skipText}>Passer</Text>
        </Pressable>
        <View style={styles.tryCenter} pointerEvents="none">
          <ProgressRing progress={count / TRY_REPS} size={250} stroke={8}>
            <Text style={styles.tryCount}>{count}</Text>
            <Text style={styles.tryTarget}>
              sur {TRY_REPS} {label.plural}
            </Text>
          </ProgressRing>
        </View>
        <Text style={styles.tryHint} pointerEvents="none">
          {!isRepCounterAvailable
            ? `Mode démo · touche l’écran à chaque ${label.singular}`
            : bodyVisible
              ? `La caméra compte tes ${label.plural}`
              : label.tip}
        </Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  safe: { flex: 1, padding: 24 },
  hookBody: { justifyContent: "center" },
  tapHint: {
    position: "absolute",
    bottom: 48,
    alignSelf: "center",
    color: colors.textFaint,
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 14 },
  back: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 34,
    lineHeight: 36,
    marginTop: -4,
  },
  track: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.12)",
    overflow: "hidden",
  },
  trackFill: { height: 4, borderRadius: 2, backgroundColor: colors.gold },
  body: { flexGrow: 1, justifyContent: "center", paddingVertical: 24 },
  questionTitle: { fontSize: 38, lineHeight: 44 },
  input: {
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radius.pill,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 22,
    paddingHorizontal: 24,
    paddingVertical: 18,
  },
  option: {
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  optionSelected: { backgroundColor: colors.text, borderColor: colors.text },
  optionText: { color: colors.text, fontFamily: fonts.semibold, fontSize: 17 },
  optionTextSelected: { color: colors.night },
  bigNumber: {
    color: colors.gold,
    fontFamily: fonts.serif,
    fontSize: 56,
    lineHeight: 62,
  },
  howRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  howIcon: { fontSize: 30 },
  tip: { flexDirection: "row", gap: 14, alignItems: "flex-start" },
  tipNumber: {
    color: colors.onSun,
    backgroundColor: colors.gold,
    width: 26,
    height: 26,
    borderRadius: 13,
    textAlign: "center",
    lineHeight: 26,
    fontFamily: fonts.bold,
    fontSize: 14,
    overflow: "hidden",
  },
  recap: { flexDirection: "row", justifyContent: "space-between" },
  planRow: { flexDirection: "row", gap: 14, alignItems: "center" },
  planWhen: {
    width: 74,
    color: colors.gold,
    fontFamily: fonts.serif,
    fontSize: 24,
  },
  evolution: { flexDirection: "row", alignItems: "center", gap: 14 },
  skip: { paddingVertical: 14, alignItems: "center" },
  skipText: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 15 },
  tryLayer: { flex: 1, padding: 24 },
  tryCenter: { flex: 1, alignItems: "center", justifyContent: "center" },
  tryCount: {
    color: colors.text,
    fontFamily: fonts.serif,
    fontSize: 120,
    lineHeight: 130,
  },
  tryTarget: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 16 },
  tryHint: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 14,
    textAlign: "center",
  },
});
