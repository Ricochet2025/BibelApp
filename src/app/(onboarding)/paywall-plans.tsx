import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform, ScrollView, Image, LayoutChangeEvent } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { spacing, onboardingAccent, onboardingAccentText } from "../../theme";
import Purchases from "react-native-purchases";
import { useOnboarding } from "../../context/OnboardingContext";
import { saveOnboardingProfile } from "../../lib/storage";
import { findPackage, useCurrentOffering } from "../../lib/purchases";

const accent = onboardingAccent;
const accentText = onboardingAccentText;

const bullets = [
  "Unbegrenzter KI-Chat zu allen Fragen zur Bibel",
  "Alle Übersetzungen und Lese-Editionen freigeschaltet",
  "Journal, Erinnerungen und Lernmodus ohne Einschränkung",
];

const features = [
  { key: "daily-verses", image: require("../../../assets/onboarding/feature-daily-verses.webp") },
  { key: "bible-study", image: require("../../../assets/onboarding/feature-bible-study.webp") },
  { key: "companion", image: require("../../../assets/onboarding/feature-companion.webp") },
  { key: "journal", image: require("../../../assets/onboarding/feature-journal.webp") },
];

const SLIDE_MARGIN = spacing.lg;

type PlanId = "monthly" | "yearly";

const SLIDE_INTERVAL_MS = 4000;

function formatWeekly(price: number, currencyCode: string): string {
  try {
    return new Intl.NumberFormat("de-DE", { style: "currency", currency: currencyCode }).format(price / 52);
  } catch {
    return `${(price / 52).toFixed(2)} ${currencyCode}`;
  }
}

export default function PaywallPlansScreen() {
  const router = useRouter();
  const { data } = useOnboarding();
  const { offering } = useCurrentOffering();
  const monthlyPackage = findPackage(offering, "$rc_monthly");
  const yearlyPackage = findPackage(offering, "$rc_annual");
  const monthlyPrice = monthlyPackage?.product.priceString ?? "2,99 €";
  const yearlyPrice = yearlyPackage?.product.priceString ?? "29,99 €";
  const yearlyWeekly = yearlyPackage
    ? formatWeekly(yearlyPackage.product.price, yearlyPackage.product.currencyCode)
    : "0,57 €";
  const [plan, setPlan] = useState<PlanId>("yearly");
  const [purchasing, setPurchasing] = useState(false);
  const [slide, setSlide] = useState(0);
  const [sliderWidth, setSliderWidth] = useState(0);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const boxWidth = sliderWidth ? sliderWidth - SLIDE_MARGIN * 2 : 0;
  const boxHeight = boxWidth ? boxWidth * 0.78 * 1.2 : 276;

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
    const selectedPackage = plan === "yearly" ? yearlyPackage : monthlyPackage;
    if (selectedPackage) {
      setPurchasing(true);
      try {
        await Purchases.purchasePackage(selectedPackage);
      } catch (error) {
        setPurchasing(false);
        if ((error as { userCancelled?: boolean }).userCancelled) return;
        return;
      }
      setPurchasing(false);
    }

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
    <SafeAreaView style={styles.container}>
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
              <Text style={styles.planPrice}>{monthlyPrice} / Monat</Text>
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
              <Text style={styles.planPrice}>{yearlyWeekly} / Woche</Text>
            </View>
            <Text style={styles.planSub}>entspricht {yearlyPrice} im Jahr</Text>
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
          style={[styles.slider, { height: boxHeight }]}
        >
          {features.map((feature) => (
            <View key={feature.key} style={[styles.slide, { width: sliderWidth || undefined }]}>
              <Image
                source={feature.image}
                style={[styles.slideImage, { width: boxHeight, height: boxHeight }]}
                resizeMode="contain"
              />
            </View>
          ))}
        </ScrollView>
        <View style={styles.dots}>
          {features.map((feature, index) => (
            <View key={feature.key} style={[styles.dot, index === slide && styles.dotActive]} />
          ))}
        </View>
      </View>

      <Pressable style={[styles.button, purchasing && styles.buttonDisabled]} onPress={finish} disabled={purchasing}>
        <Text style={styles.buttonText}>{purchasing ? "Einen Moment…" : "3 Tage kostenlos testen"}</Text>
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
  bulletCheck: { color: accent, fontWeight: "700", fontSize: 14, marginTop: 2 },
  bulletText: { flex: 1, color: "rgba(249,246,237,0.6)", fontSize: 14, lineHeight: 19 },
  plans: { gap: spacing.sm, marginBottom: spacing.md },
  plan: {
    borderWidth: 2,
    borderColor: "#3A3A3C",
    borderRadius: 16,
    padding: spacing.md,
    backgroundColor: "#242226",
  },
  planSelected: { borderColor: accent, backgroundColor: "rgba(217,164,65,0.12)" },
  planBadge: {
    position: "absolute",
    top: -11,
    left: spacing.md,
    backgroundColor: accent,
    borderRadius: 10,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  planBadgeText: { color: accentText, fontSize: 11, fontWeight: "700" },
  planRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  planLabel: { fontSize: 16, fontWeight: "700", color: "#F9F6ED" },
  planPrice: { fontSize: 16, fontWeight: "700", color: accent },
  planSub: { fontSize: 13, color: "rgba(249,246,237,0.55)", marginTop: 2 },
  slider: { marginTop: spacing.lg, flexGrow: 0 },
  slide: {
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SLIDE_MARGIN,
  },
  slideImage: {
    borderRadius: 24,
  },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: spacing.md, marginBottom: spacing.lg },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#3A3A3C" },
  dotActive: { backgroundColor: accent, width: 16 },
  button: {
    backgroundColor: accent,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: accentText, fontSize: 16, fontWeight: "700" },
});
