import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { Aurora } from "@/components/aurora";
import { Mascot } from "@/components/mascot";
import { RevealText } from "@/components/reveal-text";
import { Body, Eyebrow, PrimaryButton } from "@/components/ui";
import { PRIVACY_URL, TERMS_URL } from "@/lib/links";
import { getAccess } from "@/lib/storage";
import { MASCOT_LEVELS, MASCOT_POSES } from "@/lib/mascot";
import {
  loadPlans,
  mustSubscribe,
  PLANS,
  purchase,
  restore,
  TRIAL_DAYS,
  useProStatus,
  type Plan,
} from "@/lib/purchases";
import { colors, fonts, radius } from "@/lib/theme";

// Early users (before build 6) keep the free alarm: for them, Pro only adds these.
const PRO_EXTRAS = [
  "La ligue de la semaine contre tes potes",
  "Les squats, en plus des pompes",
  "Ta marmotte de nuit sur l’écran verrouillé",
];

/** The reminder arrives this many days before the first payment (see scheduleTrialReminder in alarm.ts). */
const REMINDER_DAYS_BEFORE = 2;

function dayLabel(daysFromNow: number) {
  const date = new Date(Date.now() + daysFromNow * 86_400_000);
  const text = date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return text.charAt(0).toUpperCase() + text.slice(1); // "Samedi 26 décembre"
}


export default function PaywallScreen() {
  const [selected, setSelected] = useState<Plan["id"]>("yearly");
  const [plans, setPlans] = useState(PLANS);
  const [busy, setBusy] = useState(false);
  const pro = useProStatus();
  // New users (build 6) see the free week told day by day, and can't close it (except in demo mode).
  // Early users (before build 6) see what Pro adds to their free alarm, with "Plus tard".
  // Preview of the onboarding (Settings): shows the new users' version, and can still be closed.
  const { apercu } = useLocalSearchParams<{ apercu?: string }>();
  const preview = apercu === "1";
  const hard = preview || getAccess() === "subscription";
  const canClose = preview || !mustSubscribe() || pro === true;

  const close = () =>
    router.canGoBack() ? router.back() : router.replace("/");

  // Swaps in the App Store prices, in the buyer's currency, once they load.
  useEffect(() => {
    loadPlans().then(setPlans);
  }, []);

  const buy = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (await purchase(selected)) close();
    } catch (error) {
      Alert.alert(
        "Achat impossible",
        error instanceof Error ? error.message : "Réessaie dans un instant.",
      );
    } finally {
      setBusy(false);
    }
  };

  const restorePurchases = async () => {
    try {
      if (await restore()) close();
      else
        Alert.alert(
          "Aucun abonnement trouvé",
          "Aucun achat à restaurer sur ce compte Apple.",
        );
    } catch {
      Alert.alert("Restauration impossible", "Réessaie dans un instant.");
    }
  };

  // Everything must fit, legal links included (Apple checks): smaller pieces below Pro Max sizes, scroll as a last resort.
  const { height } = useWindowDimensions();
  const compact = height < 900;
  // iPhone SE and mini: no mascot, so the button stays on screen without scrolling.
  const tiny = height < 720;
  const yearly = plans.find((p) => p.id === "yearly");
  const hasTrial = selected === "yearly" && /gratuit/.test(yearly?.detail ?? "");
  const cta = plans.find((p) => p.id === selected)?.cta ?? "Continuer";

  return (
    <View style={styles.screen}>
      <Aurora warmth={0.7} />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.safe}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {canClose ? (
            <Pressable onPress={close} hitSlop={12} style={styles.close}>
              <Text style={styles.closeText}>
                {preview ? "Fermer l’aperçu" : "Plus tard"}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={restorePurchases}
              hitSlop={12}
              style={styles.close}
            >
              <Text style={styles.closeText}>Restaurer</Text>
            </Pressable>
          )}

          {hard ? (
            <>
              {!tiny && (
                <Animated.View
                  entering={FadeInDown.duration(500)}
                  style={{ alignItems: "center" }}
                >
                  <Mascot
                    source={MASCOT_POSES.wake}
                    size={compact ? 92 : 130}
                    idle="float"
                  />
                </Animated.View>
              )}
              <RevealText
                text={"Essaie Debout\ngratuitement."}
                delay={150}
                style={{
                  fontSize: compact ? 40 : 48,
                  lineHeight: compact ? 44 : 54,
                }}
              />
              <Animated.View entering={FadeInDown.delay(700).duration(500)}>
                <Text style={styles.noCharge}>Rien à payer aujourd’hui.</Text>
              </Animated.View>

              {/* The free week, told day by day: nobody gets charged by surprise. */}
              <Animated.View
                entering={FadeInDown.delay(900).duration(500)}
                style={[styles.timeline, compact && { marginTop: 14 }]}
              >
                <View style={styles.rail} />
                {[
                  {
                    icon: "🔓",
                    when: "Aujourd’hui",
                    what: "Tout est débloqué : réveil, pompes et squats, ligue, marmotte de nuit.",
                  },
                  {
                    icon: "🔔",
                    when: `Jour ${TRIAL_DAYS - REMINDER_DAYS_BEFORE} · ${dayLabel(TRIAL_DAYS - REMINDER_DAYS_BEFORE)}`,
                    what: "On te prévient par notification que l’essai se termine.",
                  },
                  {
                    icon: "⭐",
                    when: `Jour ${TRIAL_DAYS} · ${dayLabel(TRIAL_DAYS)}`,
                    what: "L’abonnement commence. Annule avant, et tu ne paies rien.",
                  },
                ].map((item) => (
                  <View key={item.icon} style={styles.event}>
                    <View style={styles.dot}>
                      <Text style={{ fontSize: 15 }}>{item.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.when}>{item.when}</Text>
                      <Body style={styles.what}>{item.what}</Body>
                    </View>
                  </View>
                ))}
              </Animated.View>
            </>
          ) : (
            <Animated.View entering={FadeInDown.duration(500)}>
              <Mascot
                source={MASCOT_LEVELS[7]}
                size={compact ? 104 : 150}
                idle="float"
              />
              <Eyebrow>Debout Pro</Eyebrow>
              <RevealText
                text={"Chaque matin,\ntu gagnes."}
                style={{
                  fontSize: compact ? 42 : 52,
                  lineHeight: compact ? 46 : 56,
                }}
              />
              <View style={styles.extras}>
                {PRO_EXTRAS.map((text) => (
                  <View key={text} style={styles.extra}>
                    <View style={styles.bullet} />
                    <Body style={{ flex: 1, color: colors.text }}>{text}</Body>
                  </View>
                ))}
                <Body style={{ fontSize: 14, marginTop: 4 }}>
                  Le réveil et les pompes restent gratuits pour toi, pour
                  toujours.
                </Body>
              </View>
            </Animated.View>
          )}

          <View style={{ flex: 1, minHeight: 16 }} />

          <Animated.View entering={FadeInDown.delay(1100).duration(500)}>
            {plans.map((plan) => {
              const isSelected = selected === plan.id;
              return (
                <Pressable
                  key={plan.id}
                  onPress={() => setSelected(plan.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  style={[styles.plan, isSelected && styles.planSelected]}
                >
                  {plan.id === "yearly" && (
                    <Text style={styles.ribbon}>−69 %</Text>
                  )}
                  <View style={[styles.radio, isSelected && styles.radioOn]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.planTitle}>{plan.title}</Text>
                    <Text style={styles.planDetail}>{plan.detail}</Text>
                  </View>
                  <Text style={styles.planPrice} numberOfLines={1}>
                    {plan.price}
                  </Text>
                </Pressable>
              );
            })}

            <PrimaryButton label={cta} breathing onPress={buy} />
            <Text style={styles.reassure}>
              {hasTrial
                ? `${TRIAL_DAYS} jours gratuits, puis ${yearly?.price}. Annulable à tout moment.`
                : "Sans engagement. Annulable à tout moment."}
            </Text>
            <Text style={styles.legal}>
              Renouvellement automatique sauf résiliation au moins 24 h avant la
              fin de la période (ou de l’essai), dans les réglages de ton compte
              Apple.{" "}
              <Text
                style={styles.link}
                onPress={() => Linking.openURL(TERMS_URL)}
              >
                Conditions
              </Text>
              {" · "}
              <Text
                style={styles.link}
                onPress={() => Linking.openURL(PRIVACY_URL)}
              >
                Confidentialité
              </Text>
              {canClose ? (
                <>
                  {" · "}
                  <Text style={styles.link} onPress={restorePurchases}>
                    Restaurer
                  </Text>
                </>
              ) : null}
            </Text>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  safe: { flexGrow: 1, padding: 24, paddingTop: 12 },
  close: { alignSelf: "flex-end", minHeight: 22 },
  closeText: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 15,
  },
  noCharge: {
    color: colors.gold,
    fontFamily: fonts.semibold,
    fontSize: 18,
    marginTop: 6,
  },
  timeline: { marginTop: 22, gap: 16 },
  rail: {
    position: "absolute",
    left: 17,
    top: 20,
    bottom: 20,
    width: 2,
    backgroundColor: "rgba(255,196,107,0.35)",
  },
  event: { flexDirection: "row", gap: 14, alignItems: "flex-start" },
  dot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.nightHigh,
    borderColor: colors.gold,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  when: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 15,
  },
  what: { fontSize: 14, lineHeight: 20 },
  extras: { gap: 12, marginTop: 20 },
  extra: { flexDirection: "row", alignItems: "center", gap: 12 },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  plan: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 18,
    marginBottom: 12,
  },
  planSelected: {
    borderColor: colors.gold,
    backgroundColor: "rgba(255,196,107,0.1)",
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.textFaint,
  },
  radioOn: { borderColor: colors.gold, backgroundColor: colors.gold },
  ribbon: {
    position: "absolute",
    top: -11,
    right: 18,
    backgroundColor: colors.rose,
    color: colors.onSun,
    fontFamily: fonts.bold,
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: "hidden",
  },
  planTitle: { color: colors.text, fontFamily: fonts.semibold, fontSize: 17 },
  planDetail: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: 14,
    marginTop: 2,
  },
  planPrice: {
    color: colors.text,
    fontFamily: fonts.serif,
    fontSize: 24,
    marginLeft: 8,
    flexShrink: 0,
  },
  reassure: {
    color: colors.textMuted,
    fontFamily: fonts.medium,
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 12,
  },
  legal: {
    color: colors.textFaint,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
  link: { color: colors.textMuted, textDecorationLine: "underline" },
});
