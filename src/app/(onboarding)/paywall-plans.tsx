import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform, ScrollView, LayoutChangeEvent } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { spacing } from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";
import { saveOnboardingProfile } from "../../lib/storage";

const bullets = [
  "Unbegrenzter KI-Chat zu allen Fragen zur Bibel",
  "Alle Übersetzungen und Lese-Editionen freigeschaltet",
  "Journal, Erinnerungen und Lernmodus ohne Einschränkung",
];

const features = [
  { icon: "📖", title: "Bibel lesen & durchsuchen", text: "Finde Verse, setze Lesezeichen, speichere Favoriten." },
  { icon: "💬", title: "KI-Chat zur Bibel", text: "Stelle Fragen und erhalte sofort verständliche Antworten." },
  { icon: "✍️", title: "Journal schreiben", text: "Halte deine Gedanken, Gebete und Erkenntnisse fest." },
  { icon: "🌱", title: "Geistlich wachsen", text: "Lernmodus, Erinnerungen und ein Belohnungssystem." },
];

type PlanId = "monthly" | "yearly";

const SLIDE_INTERVAL_MS = 4000;

export default function PaywallPlansScreen() {
  const router = useRouter();
  const { data } = useOnboarding();
  const [plan, setPlan] = useState<PlanId>("yearly");
  const [slide, setSlide] = useState(0);
  const [sliderWidth, setSliderWidth] = useState(0);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  function onSliderLayout(event: LayoutChangeEvent) {
    setSliderWidth(event.nativeEvent.layout.width);
  }

  useEffect(() => {
    if (!sliderWidth) return;
    const timer = setInterval(() => {
      setSlide((current) => {
        const next = (current + 1) % features.length;
        scrollRef.current?.scrollTo({ x: next * sliderWidth, animated: true });
        return next;
      });
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [sliderWidth]);

  async function finish() {
    await saveOnboardingProfile({
      name: data.name,
      source: data.source,
      religiousDataConsent: true,
      denomination: data.denomination,
      translation: data.translation,
      wordFamiliarity: data.wordFamiliarity,
      faithStage: data.faithStage,
      contentTypes: data.contentTypes,
      goals: data.goals,
      interests: data.interests,
      strugglingWith: data.strugglingWith,
      gratefulFor: data.gratefulFor,
      theme: data.theme,
      iconStyle: data.iconStyle,
      textSize: data.textSize,
      streakDays: data.streakDays,
      habitHelper: data.habitHelper,
      notificationCount: data.notificationCount,
      notificationStartTime: data.notificationStartTime,
      notificationEndTime: data.notificationEndTime,
      notificationPermissionGranted: data.notificationPermissionGranted,
      completedAt: new Date().toISOString(),
    });
    router.replace("/(tabs)");
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.body}>
        <Text style={styles.title}>Hol das Beste{"\n"}aus der Bibel-App heraus</Text>
        <View style={styles.bullets}>
          {bullets.map((bullet) => (
            <View key={bullet} style={styles.bulletRow}>
              <Text style={styles.bulletCheck}>✓</Text>
              <Text style={styles.bulletText}>{bullet}</Text>
            </View>
          ))}
        </View>

        <View style={styles.plans}>
          <Pressable
            style={[styles.plan, plan === "monthly" && styles.planSelected]}
            onPress={() => setPlan("monthly")}
          >
            <View style={styles.planRow}>
              <Text style={styles.planLabel}>Monatlich</Text>
              <Text style={styles.planPrice}>2,99 € / Monat</Text>
            </View>
            <Text style={styles.planSub}>3 Tage kostenlos testen, danach monatlich kündbar</Text>
          </Pressable>
          <Pressable
            style={[styles.plan, plan === "yearly" && styles.planSelected]}
            onPress={() => setPlan("yearly")}
          >
            <View style={styles.planBadge}><Text style={styles.planBadgeText}>Am beliebtesten</Text></View>
            <View style={styles.planRow}>
              <Text style={styles.planLabel}>Jährlich</Text>
              <Text style={styles.planPrice}>0,57 € / Woche</Text>
            </View>
            <Text style={styles.planSub}>entspricht 29,99 € im Jahr</Text>
          </Pressable>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onLayout={onSliderLayout}
          onMomentumScrollEnd={(e) =>
            sliderWidth && setSlide(Math.round(e.nativeEvent.contentOffset.x / sliderWidth))
          }
          style={styles.slider}
        >
          {features.map((feature) => (
            <View key={feature.title} style={[styles.slide, { width: sliderWidth || undefined }]}>
              <Text style={styles.slideIcon}>{feature.icon}</Text>
              <Text style={styles.slideTitle}>{feature.title}</Text>
              <Text style={styles.slideText}>{feature.text}</Text>
            </View>
          ))}
        </ScrollView>
        <View style={styles.dots}>
          {features.map((feature, index) => (
            <View key={feature.title} style={[styles.dot, index === slide && styles.dotActive]} />
          ))}
        </View>
      </View>

      <Pressable style={styles.button} onPress={finish}>
        <Text style={styles.buttonText}>3 Tage kostenlos testen</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#19181B" },
  body: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "700",
    color: "#F9F6ED",
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    marginBottom: spacing.sm,
  },
  bullets: { marginBottom: spacing.md, gap: 6 },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  bulletCheck: { color: "#D9A441", fontWeight: "700", fontSize: 14, marginTop: 2 },
  bulletText: { flex: 1, color: "rgba(249,246,237,0.6)", fontSize: 14, lineHeight: 19 },
  plans: { gap: spacing.sm, marginBottom: spacing.md },
  plan: {
    borderWidth: 2,
    borderColor: "#3A3A3C",
    borderRadius: 16,
    padding: spacing.md,
    backgroundColor: "#242226",
  },
  planSelected: { borderColor: "#D9A441", backgroundColor: "rgba(217,164,65,0.12)" },
  planBadge: {
    position: "absolute",
    top: -11,
    left: spacing.md,
    backgroundColor: "#D9A441",
    borderRadius: 10,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  planBadgeText: { color: "#241C0C", fontSize: 11, fontWeight: "700" },
  planRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  planLabel: { fontSize: 16, fontWeight: "700", color: "#F9F6ED" },
  planPrice: { fontSize: 16, fontWeight: "700", color: "#D9A441" },
  planSub: { fontSize: 13, color: "rgba(249,246,237,0.55)", marginTop: 2 },
  slider: { flexGrow: 0, marginTop: spacing.xs },
  slide: { alignItems: "center", paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  slideIcon: { fontSize: 32, marginBottom: spacing.xs },
  slideTitle: { fontSize: 15, fontWeight: "700", color: "#F9F6ED", marginBottom: 2, textAlign: "center" },
  slideText: { fontSize: 13, lineHeight: 18, color: "rgba(249,246,237,0.55)", textAlign: "center" },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: spacing.xs },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#3A3A3C" },
  dotActive: { backgroundColor: "#D9A441", width: 16 },
  button: {
    backgroundColor: "#D9A441",
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  buttonText: { color: "#241C0C", fontSize: 16, fontWeight: "700" },
});
