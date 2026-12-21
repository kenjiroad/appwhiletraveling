import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as StoreReview from "expo-store-review";
import { useEffect, useState } from "react";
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
import { Mascot } from "@/components/mascot";
import { ChoiceList } from "@/components/onboarding/choice-list";
import { HoldToCommit } from "@/components/onboarding/hold-to-commit";
import { TryChallenge } from "@/components/onboarding/try-challenge";
import { SoundPicker } from "@/components/sound-picker";
import { TimeStepper } from "@/components/time-stepper";
import {
  Body,
  Eyebrow,
  Glass,
  Label,
  PrimaryButton,
  Serif,
} from "@/components/ui";
import { requestAlarmPermissionAsync, scheduleAlarms } from "@/lib/alarm";
import { EXERCISE_LABELS, formatTime, REP_OPTIONS } from "@/lib/exercises";
import { MASCOT_LEVELS, MASCOT_POSES } from "@/lib/mascot";
import { getXp, rankFor, XP_PER_COMPLETED_DAY } from "@/lib/progress";
import { soundFor } from "@/lib/sounds";
import {
  DEFAULT_SETTINGS,
  recordSession,
  saveSettings,
  type Settings,
} from "@/lib/storage";
import { syncNow } from "@/lib/sync";
import { colors, fonts, gradients, radius } from "@/lib/theme";
import { requestCameraPermissionAsync } from "../../modules/rep-counter";

// The onboarding (build 6, 21/12/2026), see docs/29: name the problem, get to know the person and show it
// back to them, then let them do a few real reps before any alarm or payment, choose the ringtone,
// commit, and see tomorrow morning. The paywall comes after, once, and can always be closed.
const STEPS = [
  "problem",
  "snooze",
  "name",
  "hello",
  "snoozes",
  "inBed",
  "goals",
  "mirror",
  "time",
  "exercise",
  "tryIntro",
  "try",
  "win",
  "sound",
  "alarm",
  "commit",
  "plan",
] as const;
type Step = (typeof STEPS)[number];

/** Steps you move past by touching the screen: a sentence to read, nothing to answer. */
const TAP_STEPS: Step[] = ["problem", "snooze", "hello"];

/** Reps for the first try: enough to feel the camera count, short enough for anyone. */
const TRY_REPS = 5;

const SNOOZE_OPTIONS = [
  "Jamais",
  "1 ou 2 fois",
  "3 à 5 fois",
  "J’ai arrêté de compter",
];

/** Minutes in bed after waking up: the middle of each range, for the yearly total. */
const IN_BED_OPTIONS = [
  { value: 3, label: "Moins de 5 minutes" },
  { value: 10, label: "5 à 15 minutes" },
  { value: 20, label: "15 à 30 minutes" },
  { value: 45, label: "30 minutes à 1 heure" },
  { value: 75, label: "Plus d’une heure" },
];

const GOAL_OPTIONS = [
  "Me lever à l’heure",
  "Bouger chaque matin",
  "Lâcher mon téléphone au lit",
  "Avoir de l’énergie dès le réveil",
  "Être fier de ma journée",
];
const MAX_GOALS = 3;

/** Real arithmetic on their own answer, never an invented statistic. */
function yearlyLoss(minutesPerDay: number) {
  const hours = (minutesPerDay * 365) / 60;
  return hours >= 48
    ? `plus de ${Math.floor(hours / 24)} jours`
    : `${Math.round(hours)} heures`;
}

function minutesLabel(minutes: number) {
  return minutes >= 60 ? "plus d’une heure" : `environ ${minutes} minutes`;
}

/** "Demain, mardi" or "Aujourd’hui": when the alarm rings next. */
function nextRingLabel(hour: number, minute: number) {
  const now = new Date();
  const ring = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hour,
    minute,
  );
  if (ring > now) return "Aujourd’hui";
  ring.setDate(ring.getDate() + 1);
  return `Demain, ${ring.toLocaleDateString("fr-FR", { weekday: "long" })}`;
}

const tips = {
  pushup: [
    "Pose ton téléphone par terre, debout contre un objet.",
    "Mets-toi à 1 mètre, de face ou de profil.",
    "Tout ton corps doit être dans l’image.",
    "Une pièce éclairée, c’est mieux.",
  ],
  squat: [
    "Pose ton téléphone contre un mur, à 2 mètres.",
    "Tout ton corps doit être dans l’image.",
    "Une pièce éclairée, c’est mieux.",
  ],
};

export default function OnboardingScreen() {
  const [step, setStep] = useState<Step>("problem");
  const [settings, setSettings] = useState<Settings>({
    ...DEFAULT_SETTINGS,
    sound: "marimba",
  });
  const [snoozes, setSnoozes] = useState<string | null>(null);
  const [inBed, setInBed] = useState<number | null>(null);
  const [goals, setGoals] = useState<string[]>([]);
  const [triedReps, setTriedReps] = useState(0);
  const [holding, setHolding] = useState(false);
  const [committed, setCommitted] = useState(false);
  const stepIndex = STEPS.indexOf(step);
  const name = settings.name?.trim() ?? "";
  const label = EXERCISE_LABELS[settings.exercise];

  const finish = async () => {
    await requestCameraPermissionAsync();
    saveSettings(settings);
    syncNow();
    await scheduleAlarms(settings);
    // Freemium: the app is ready to use; Debout Pro is offered once, and "Plus tard" leads straight in.
    router.replace("/");
    router.push("/paywall");
  };

  const goTo = (target: Step) => {
    Haptics.selectionAsync();
    setStep(target);
  };
  const next = () =>
    stepIndex < STEPS.length - 1 ? goTo(STEPS[stepIndex + 1]) : finish();
  // The try and its victory are a one-off: going back from the ringtone returns to the explanation.
  const back = () => {
    let i = stepIndex - 1;
    while (i > 0 && (STEPS[i] === "try" || STEPS[i] === "win")) i -= 1;
    if (i >= 0) goTo(STEPS[i]);
  };

  const startTry = async () => {
    const allowed = await requestCameraPermissionAsync();
    if (allowed) return goTo("try");
    Alert.alert(
      "Caméra refusée",
      "Sans caméra, Debout ne peut pas compter. Tu pourras l’autoriser dans les réglages de l’iPhone → Debout.",
    );
    goTo("sound");
  };

  const finishTry = (reps: number) => {
    // The reps earn XP, but the day isn't "done": that would switch off tomorrow's… or today's alarm.
    recordSession(reps, false);
    setTriedReps(reps);
    setStep("win");
  };

  const allowAlarm = async () => {
    await requestAlarmPermissionAsync();
    next();
  };

  // Right after the first win, when people are proud of it: iOS decides whether the rating card shows.
  useEffect(() => {
    if (step !== "win") return;
    const id = setTimeout(async () => {
      try {
        if (await StoreReview.isAvailableAsync())
          await StoreReview.requestReview();
      } catch {
        // No rating card (web preview, TestFlight limits): nothing to do.
      }
    }, 1800);
    return () => clearTimeout(id);
  }, [step]);

  const canContinue =
    (step !== "snoozes" || snoozes != null) &&
    (step !== "inBed" || inBed != null) &&
    (step !== "goals" || goals.length > 0);

  const enter = (i: number) => FadeInDown.delay(80 + i * 110).duration(550);

  if (step === "try") {
    return (
      <TryChallenge
        exercise={settings.exercise}
        target={TRY_REPS}
        onDone={finishTry}
        onSkip={() => goTo("sound")}
      />
    );
  }

  if (step === "win") {
    return (
      <View style={styles.screen}>
        <LinearGradient
          colors={gradients.dawn}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView style={styles.winSafe}>
          <View style={styles.winTop}>
            <Animated.View
              entering={ZoomIn.springify().mass(1).damping(14).stiffness(220)}
            >
              <Mascot source={MASCOT_POSES.victory} size={210} idle="bounce" />
            </Animated.View>
            <Animated.View
              entering={FadeInDown.delay(200).duration(600)}
              style={{ alignItems: "center" }}
            >
              <Eyebrow style={{ color: "rgba(255,255,255,0.85)" }}>
                Premier essai réussi
              </Eyebrow>
              <Serif style={styles.winTitle}>
                {name ? `Bravo ${name}.` : "Bravo."}
              </Serif>
              <Serif style={styles.winXp}>+{triedReps} XP</Serif>
            </Animated.View>
          </View>
          <Animated.View entering={FadeInDown.delay(500).duration(600)}>
            <Glass style={styles.winCard}>
              <Body style={{ color: "#FFFFFF" }}>
                Tu viens de voir l’IA compter tes {label.plural}. Demain matin,
                c’est pour de vrai : {settings.reps} {label.plural} pour arrêter
                le réveil.
              </Body>
            </Glass>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(700).duration(600)}>
            <PrimaryButton
              label="Continuer"
              tone="dawn"
              onPress={() => goTo("sound")}
            />
          </Animated.View>
        </SafeAreaView>
      </View>
    );
  }

  const tapToContinue = TAP_STEPS.includes(step);
  const ring = nextRingLabel(settings.hour, settings.minute);
  const inThreeWeeks = rankFor(
    getXp() + 21 * (settings.reps + XP_PER_COMPLETED_DAY),
  );

  const content = (
    <Animated.View
      key={step}
      exiting={FadeOutUp.duration(200)}
      style={{ gap: 18 }}
    >
      {step === "problem" && (
        <>
          <Animated.View entering={enter(0)}>
            <Serif style={styles.giant}>
              Le problème, ce n’est pas ton réveil.
            </Serif>
          </Animated.View>
          <Animated.View entering={enter(4)}>
            <Serif style={[styles.giant, styles.gold]}>
              C’est qu’il s’arrête trop facilement.
            </Serif>
          </Animated.View>
        </>
      )}

      {step === "snooze" && (
        <>
          <Animated.View entering={enter(0)}>
            <Serif style={styles.giant}>Encore 9 minutes…</Serif>
          </Animated.View>
          <Animated.View entering={enter(3)}>
            <Serif style={styles.giant}>Puis encore 9…</Serif>
          </Animated.View>
          <Animated.View entering={enter(6)}>
            <Serif style={[styles.giant, styles.gold]}>
              Et la journée commence en retard.
            </Serif>
          </Animated.View>
        </>
      )}

      {step === "name" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Ton pseudo</Eyebrow>
            <Serif>Comment on t’appelle ?</Serif>
          </Animated.View>
          <Animated.View entering={enter(1)}>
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
              onSubmitEditing={next}
              keyboardAppearance="dark"
            />
          </Animated.View>
          <Animated.View entering={enter(2)}>
            <Body>C’est le nom que tes potes verront dans la ligue.</Body>
          </Animated.View>
        </>
      )}

      {step === "hello" && (
        <View style={{ alignItems: "center", gap: 6 }}>
          <Animated.View entering={enter(0)} style={styles.bubble}>
            <Text style={styles.bubbleText}>
              {name ? `Salut ${name} !` : "Salut !"}
              {"\n"}Voyons à quoi ressemblent tes matins.
            </Text>
          </Animated.View>
          <View style={styles.bubbleTail} />
          <Animated.View entering={enter(1)}>
            <Mascot source={MASCOT_POSES.wake} size={200} />
          </Animated.View>
        </View>
      )}

      {step === "snoozes" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Tes matins</Eyebrow>
            <Serif>Tu appuies combien de fois sur snooze ?</Serif>
          </Animated.View>
          <ChoiceList
            options={SNOOZE_OPTIONS.map((o) => ({ value: o, label: o }))}
            selected={snoozes ? [snoozes] : []}
            onToggle={setSnoozes}
          />
        </>
      )}

      {step === "inBed" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Tes matins</Eyebrow>
            <Serif>Une fois réveillé, tu restes combien de temps au lit ?</Serif>
          </Animated.View>
          <ChoiceList
            options={IN_BED_OPTIONS}
            selected={inBed != null ? [inBed] : []}
            onToggle={setInBed}
          />
        </>
      )}

      {step === "goals" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Ton objectif</Eyebrow>
            <Serif>Qu’est-ce que tu veux changer ?</Serif>
            <Body>Jusqu’à {MAX_GOALS} réponses.</Body>
          </Animated.View>
          <ChoiceList
            options={GOAL_OPTIONS.map((o) => ({ value: o, label: o }))}
            selected={goals}
            onToggle={(goal) =>
              setGoals((current) =>
                current.includes(goal)
                  ? current.filter((g) => g !== goal)
                  : current.length < MAX_GOALS
                    ? [...current, goal]
                    : current,
              )
            }
          />
        </>
      )}

      {step === "mirror" &&
        (inBed != null && inBed >= 10 ? (
          <>
            <Animated.View entering={enter(0)}>
              <Eyebrow>{name || "Toi"}, chaque matin</Eyebrow>
              <Serif>Tu restes au lit {minutesLabel(inBed)}.</Serif>
            </Animated.View>
            <Animated.View entering={enter(3)}>
              <Body>Sur un an, ça fait</Body>
              <Serif style={[styles.giant, styles.gold]}>
                {yearlyLoss(inBed)}.
              </Serif>
            </Animated.View>
            <Animated.View entering={enter(6)}>
              <Body style={styles.lead}>
                Avec Debout, ton réveil ne s’arrête que quand tu es debout. Pas
                avant.
              </Body>
            </Animated.View>
          </>
        ) : (
          <>
            <Animated.View entering={enter(0)}>
              <Eyebrow>{name || "Toi"}, chaque matin</Eyebrow>
              <Serif style={styles.giant}>Tu te lèves vite.</Serif>
            </Animated.View>
            <Animated.View entering={enter(3)}>
              <Body style={styles.lead}>
                Debout va t’aider à tenir chaque matin, et à bouger dès le
                réveil.
              </Body>
            </Animated.View>
          </>
        ))}

      {step === "time" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Ton réveil</Eyebrow>
            <Serif>Debout à quelle heure ?</Serif>
          </Animated.View>
          <Animated.View entering={enter(1)}>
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
          <Animated.View entering={enter(2)}>
            <Body>Il sonne tous les jours. Tu le changes quand tu veux.</Body>
          </Animated.View>
        </>
      )}

      {step === "exercise" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Le défi du matin</Eyebrow>
            <Serif>Qu’est-ce qui arrête ton réveil ?</Serif>
          </Animated.View>
          <Animated.View entering={enter(1)} style={{ gap: 10 }}>
            <ExerciseChoice
              value={settings.exercise}
              onChange={(exercise) => setSettings({ ...settings, exercise })}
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
          <Animated.View entering={enter(2)}>
            <Body>
              Chaque {label.singular} te rapporte de l’XP. Huit niveaux, de la
              Marmotte à la Légende.
            </Body>
          </Animated.View>
        </>
      )}

      {step === "tryIntro" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Essaie maintenant</Eyebrow>
            <Serif>
              {TRY_REPS} {label.plural}, pour voir.
            </Serif>
          </Animated.View>
          <Animated.View entering={enter(1)}>
            <Glass style={{ gap: 12 }}>
              {tips[settings.exercise].map((tip, i) => (
                <View key={tip} style={styles.tip}>
                  <Text style={styles.tipNumber}>{i + 1}</Text>
                  <Body style={{ flex: 1, color: colors.text }}>{tip}</Body>
                </View>
              ))}
            </Glass>
          </Animated.View>
          <Animated.View entering={enter(2)}>
            <Body>
              La caméra est analysée sur ton iPhone : aucune image n’est
              envoyée ni enregistrée.
            </Body>
          </Animated.View>
        </>
      )}

      {step === "sound" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Ta sonnerie</Eyebrow>
            <Serif>Avec quoi on te réveille ?</Serif>
            <Body>Touche pour écouter. Tu pourras la changer plus tard.</Body>
          </Animated.View>
          <Animated.View entering={enter(1)}>
            <SoundPicker
              value={settings.sound}
              onChange={(sound) => setSettings({ ...settings, sound })}
            />
          </Animated.View>
        </>
      )}

      {step === "alarm" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Dernière autorisation</Eyebrow>
            <Serif>Pour que le réveil sonne vraiment.</Serif>
          </Animated.View>
          <Animated.View entering={enter(1)}>
            <Glass style={{ gap: 6 }}>
              <Label>Le réveil de l’iPhone</Label>
              <Body>
                Il sonne en plein écran, même en silencieux, comme l’app
                Horloge.
              </Body>
            </Glass>
          </Animated.View>
          <Animated.View entering={enter(2)}>
            <Glass style={{ gap: 6 }}>
              <Label>Les notifications</Label>
              <Body>
                Un rappel si tu traînes au lit, et un autre pour te coucher à
                l’heure.
              </Body>
            </Glass>
          </Animated.View>
        </>
      )}

      {step === "commit" && (
        <>
          <Animated.View entering={enter(0)} style={{ alignItems: "center" }}>
            <Mascot
              source={
                committed
                  ? MASCOT_POSES.victory
                  : holding
                    ? MASCOT_POSES.wake
                    : MASCOT_POSES.sleep
              }
              size={150}
              idle={committed ? "bounce" : "breathe"}
            />
          </Animated.View>
          <Animated.View entering={enter(1)}>
            <Serif>Prêt à te lever pour de vrai ?</Serif>
          </Animated.View>
          <Animated.View entering={enter(2)}>
            <Glass style={{ gap: 12 }}>
              <View style={styles.recapRow}>
                <Body>Réveil</Body>
                <Label>{formatTime(settings.hour, settings.minute)}</Label>
              </View>
              <View style={styles.recapRow}>
                <Body>Défi</Body>
                <Label>
                  {settings.reps} {label.plural}
                </Label>
              </View>
              <View style={styles.recapRow}>
                <Body>Sonnerie</Body>
                <Label>{soundFor(settings.sound).label}</Label>
              </View>
            </Glass>
          </Animated.View>
        </>
      )}

      {step === "plan" && (
        <>
          <Animated.View entering={enter(0)}>
            <Eyebrow>Ton plan</Eyebrow>
            <Serif>
              {ring} à {formatTime(settings.hour, settings.minute)}
            </Serif>
          </Animated.View>
          <Animated.View entering={enter(1)}>
            <Glass style={{ gap: 14 }}>
              {[
                `${soundFor(settings.sound).label} sonne`,
                `${settings.reps} ${label.plural} devant la caméra`,
                "Ta journée commence",
              ].map((line, i) => (
                <View key={line} style={styles.tip}>
                  <View style={[styles.dot, i === 2 && styles.dotSun]} />
                  <Body style={{ flex: 1, color: colors.text }}>{line}</Body>
                </View>
              ))}
            </Glass>
          </Animated.View>
          <Animated.View entering={enter(2)}>
            <Glass style={styles.levelCard}>
              <Mascot
                source={MASCOT_LEVELS[inThreeWeeks.index]}
                size={80}
                idle="float"
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Body>Dans 3 semaines, à ce rythme</Body>
                <Label>
                  Niveau {inThreeWeeks.index + 1} · {inThreeWeeks.rank.name}
                </Label>
              </View>
            </Glass>
          </Animated.View>
        </>
      )}
    </Animated.View>
  );

  return (
    <View style={styles.screen}>
      <Aurora warmth={stepIndex / (STEPS.length - 1)} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable
            onPress={back}
            hitSlop={12}
            disabled={stepIndex === 0}
            style={[styles.back, stepIndex === 0 && styles.hidden]}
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

        {tapToContinue ? (
          <Pressable
            style={{ flex: 1 }}
            onPress={next}
            accessibilityRole="button"
            accessibilityHint="Touche pour continuer"
          >
            <View style={styles.body}>{content}</View>
            <Animated.Text
              entering={FadeIn.delay(1400).duration(600)}
              style={styles.tapHint}
            >
              Touche pour continuer
            </Animated.Text>
          </Pressable>
        ) : (
          // The button sits inside, so it rises above the keyboard on the name step.
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.scroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {content}
            </ScrollView>

            {step === "tryIntro" ? (
              <View style={{ gap: 6 }}>
                <PrimaryButton
                  label="Lancer l’essai"
                  breathing
                  onPress={startTry}
                />
                <Pressable
                  onPress={() => goTo("sound")}
                  hitSlop={8}
                  style={styles.later}
                >
                  <Text style={styles.laterText}>Plus tard</Text>
                </Pressable>
              </View>
            ) : step === "commit" ? (
              <HoldToCommit
                onHolding={setHolding}
                onCommit={() => {
                  setCommitted(true);
                  setTimeout(next, 900);
                }}
              />
            ) : (
              <PrimaryButton
                label={
                  step === "alarm"
                    ? "Autoriser"
                    : step === "plan"
                      ? "C’est parti"
                      : "Continuer"
                }
                breathing={step === "plan"}
                disabled={!canContinue}
                onPress={step === "alarm" ? allowAlarm : next}
              />
            )}
          </KeyboardAvoidingView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  safe: { flex: 1, padding: 24 },
  header: { flexDirection: "row", alignItems: "center", gap: 14 },
  back: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  hidden: { opacity: 0 },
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
  body: { flex: 1, justifyContent: "center" },
  scroll: { flexGrow: 1, justifyContent: "center", paddingVertical: 20 },
  giant: { fontSize: 50, lineHeight: 54, letterSpacing: -1 },
  gold: { color: colors.gold },
  lead: { fontSize: 18, lineHeight: 27 },
  tapHint: {
    color: colors.textFaint,
    fontFamily: fonts.medium,
    fontSize: 14,
    textAlign: "center",
    paddingBottom: 8,
  },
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
  bubble: {
    backgroundColor: colors.text,
    borderRadius: radius.md,
    paddingHorizontal: 22,
    paddingVertical: 16,
    maxWidth: 300,
  },
  bubbleText: {
    color: colors.night,
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 25,
    textAlign: "center",
  },
  bubbleTail: {
    width: 18,
    height: 18,
    backgroundColor: colors.text,
    transform: [{ rotate: "45deg" }],
    marginTop: -15,
  },
  tip: { flexDirection: "row", alignItems: "center", gap: 14 },
  tipNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    overflow: "hidden",
    textAlign: "center",
    lineHeight: 26,
    backgroundColor: "rgba(255,196,107,0.18)",
    color: colors.gold,
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  dotSun: { backgroundColor: colors.gold },
  levelCard: { flexDirection: "row", alignItems: "center", gap: 16 },
  recapRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  later: { paddingVertical: 10, alignItems: "center" },
  laterText: { color: colors.textMuted, fontFamily: fonts.medium, fontSize: 15 },
  winSafe: { flex: 1, padding: 24, justifyContent: "space-between" },
  winTop: { alignItems: "center", gap: 4, marginTop: 30 },
  winTitle: { fontSize: 60, lineHeight: 66, color: "#FFFFFF" },
  winXp: { fontSize: 40, lineHeight: 46, color: "#FFF4E0" },
  winCard: {
    backgroundColor: "rgba(10,11,26,0.35)",
    borderColor: "rgba(255,255,255,0.25)",
  },
});
