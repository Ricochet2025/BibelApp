import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform, ScrollView, Image, LayoutChangeEvent, Modal, TextInput, Keyboard } from "react-native";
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

function formatPrice(price: number, currencyCode: string): string {
  try {
    return new Intl.NumberFormat("de-DE", { style: "currency", currency: currencyCode }).format(price);
  } catch {
    return `${price.toFixed(2)} ${currencyCode}`;
  }
}

// Platzhalter-Codes für den Rabattcode-Button. Die eigentliche Einlösung läuft
// später über ein in App Store Connect angelegtes Offer-Code-Angebot (gleicher
// Code-String); bis das steht, wirkt der Code nur auf die angezeigten Preise.
const DISCOUNT_CODES: Record<string, { percent: number; plan: "yearly" }> = {
  JESUS10: { percent: 10, plan: "yearly" },
};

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
  const [codeModalVisible, setCodeModalVisible] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [appliedCode, setAppliedCode] = useState<{ code: string; percent: number } | null>(null);
  const discountedYearlyPrice =
    appliedCode && yearlyPackage
      ? formatPrice(yearlyPackage.product.price * (1 - appliedCode.percent / 100), yearlyPackage.product.currencyCode)
      : null;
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
        // TODO: sobald das Offer-Code-Angebot in App Store Connect steht, hier bei
        // appliedCode den passenden StoreKit-Discount suchen und über
        // Purchases.purchasePackage(selectedPackage, { discount }) einlösen, statt
        // den Rabatt nur in der Preisanzeige zu zeigen.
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

  function openCodeModal() {
    setCodeError(null);
    setCodeInput(appliedCode?.code ?? "");
    setCodeModalVisible(true);
  }

  function closeCodeModal() {
    setCodeModalVisible(false);
    Keyboard.dismiss();
  }

  function submitCode() {
    const normalized = codeInput.trim().toUpperCase();
    const match = DISCOUNT_CODES[normalized];
    if (!match) {
      setCodeError("Dieser Rabattcode ist ungültig.");
      return;
    }
    setPlan(match.plan);
    setAppliedCode({ code: normalized, percent: match.percent });
    closeCodeModal();
  }

  function removeCode() {
    setAppliedCode(null);
    setCodeInput("");
    setCodeError(null);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.body}>
        <Text style={styles.title}>Hol das Beste{"\n"}aus Psalio heraus</Text>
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
            {discountedYearlyPrice ? (
              <Text style={styles.planSub}>
                statt <Text style={styles.planPriceStrike}>{yearlyPrice}</Text> jetzt {discountedYearlyPrice} im Jahr ·
                Code {appliedCode?.code}
              </Text>
            ) : (
              <Text style={styles.planSub}>entspricht {yearlyPrice} im Jahr</Text>
            )}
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

      <Pressable style={styles.codeLinkRow} onPress={openCodeModal} hitSlop={8}>
        <Text style={styles.codeLink}>
          {appliedCode ? `Rabattcode „${appliedCode.code}" aktiv` : "Rabattcode?"}
        </Text>
      </Pressable>

      <Modal visible={codeModalVisible} transparent animationType="fade" onRequestClose={closeCodeModal}>
        <Pressable style={styles.modalOverlay} onPress={closeCodeModal}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Rabattcode einlösen</Text>
            <Text style={styles.modalSubtitle}>Gilt aktuell nur für das Jahresabo.</Text>
            <TextInput
              style={styles.modalInput}
              value={codeInput}
              onChangeText={(value) => {
                setCodeInput(value);
                setCodeError(null);
              }}
              placeholder="z. B. JESUS10"
              placeholderTextColor="rgba(249,246,237,0.35)"
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={submitCode}
            />
            {codeError ? <Text style={styles.modalError}>{codeError}</Text> : null}
            <View style={styles.modalButtonRow}>
              <Pressable style={styles.modalButtonGhost} onPress={closeCodeModal}>
                <Text style={styles.modalButtonGhostText}>Abbrechen</Text>
              </Pressable>
              <Pressable style={styles.modalButtonPrimary} onPress={submitCode}>
                <Text style={styles.modalButtonPrimaryText}>Einlösen</Text>
              </Pressable>
            </View>
            {appliedCode ? (
              <Pressable onPress={removeCode} hitSlop={8}>
                <Text style={styles.modalRemove}>Code entfernen</Text>
              </Pressable>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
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
  planPriceStrike: { textDecorationLine: "line-through", color: "rgba(249,246,237,0.4)" },
  codeLinkRow: { alignItems: "center", marginTop: -spacing.sm, marginBottom: spacing.md },
  codeLink: {
    color: "rgba(249,246,237,0.6)",
    fontSize: 13,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  modalCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#242226",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#3A3A3C",
    padding: spacing.lg,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#F9F6ED", marginBottom: 4 },
  modalSubtitle: { fontSize: 13, color: "rgba(249,246,237,0.55)", marginBottom: spacing.md },
  modalInput: {
    borderWidth: 2,
    borderColor: "#3A3A3C",
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: "#F9F6ED",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  modalError: { color: "#E07A5F", fontSize: 13, marginBottom: spacing.sm },
  modalButtonRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.xs },
  modalButtonGhost: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#3A3A3C",
  },
  modalButtonGhostText: { color: "rgba(249,246,237,0.7)", fontWeight: "600", fontSize: 14 },
  modalButtonPrimary: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center", backgroundColor: accent },
  modalButtonPrimaryText: { color: accentText, fontWeight: "700", fontSize: 14 },
  modalRemove: {
    textAlign: "center",
    color: "rgba(249,246,237,0.5)",
    fontSize: 12,
    marginTop: spacing.md,
    textDecorationLine: "underline",
  },
});
