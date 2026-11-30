import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding, TextSizePreference } from "../../context/OnboardingContext";
import { colors, spacing } from "../../theme";

// Platzhalter-Looks: noch kein echtes Theming, nur die Vorlieben-Auswahl fürs Onboarding.
const themeOptions: { value: string; label: string; swatch: string; sample: string }[] = [
  { value: "system", label: "System", swatch: colors.surface, sample: colors.text },
  { value: "pergament", label: "Pergament", swatch: "#F1E4C8", sample: "#4A362A" },
  { value: "mitternacht", label: "Mitternacht", swatch: "#201A14", sample: "#F4E9D8" },
  { value: "morgenroete", label: "Morgenröte", swatch: "#D9A866", sample: "#2E2117" },
  { value: "weizenfeld", label: "Weizenfeld", swatch: "#C9B07A", sample: "#2E2117" },
  { value: "olivenhain", label: "Olivenhain", swatch: "#6E7456", sample: "#F4E9D8" },
];

const textSizeOptions: { value: TextSizePreference; label: string }[] = [
  { value: "small", label: "Klein" },
  { value: "medium", label: "Mittel" },
  { value: "large", label: "Groß" },
];

export default function AppearanceScreen() {
  const router = useRouter();
  const { data, setTheme, setTextSize } = useOnboarding();

  return (
    <OnboardingScaffold
      title="Wie soll die App aussehen?"
      subtitle="Ein erster Look – du kannst das später jederzeit anpassen."
      step={12}
      totalSteps={15}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/icon-picker")}
    >
      <Text style={styles.sectionTitle}>Darstellung</Text>
      <View style={styles.grid}>
        {themeOptions.map((option) => {
          const selected = data.theme === option.value;
          return (
            <Pressable
              key={option.value}
              style={[styles.swatch, { backgroundColor: option.swatch }, selected && styles.swatchSelected]}
              onPress={() => setTheme(option.value)}
            >
              {selected ? <View style={styles.checkBadge}><Text style={styles.checkBadgeText}>✓</Text></View> : null}
              <Text style={[styles.swatchSample, { color: option.sample }]}>Aa</Text>
              <Text style={[styles.swatchLabel, { color: option.sample }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.sectionTitle, styles.sectionTitleSpaced]}>Textgröße</Text>
      {textSizeOptions.map((option) => (
        <SelectableOption
          key={option.value}
          label={option.label}
          selected={data.textSize === option.value}
          onPress={() => setTextSize(option.value)}
        />
      ))}
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 14, fontWeight: "600", color: colors.textMuted, marginBottom: spacing.sm },
  sectionTitleSpaced: { marginTop: spacing.lg },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  swatch: {
    width: "31%",
    aspectRatio: 0.78,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.sm,
  },
  swatchSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  swatchSample: { fontSize: 20, fontWeight: "700" },
  swatchLabel: { fontSize: 12, fontWeight: "600", marginTop: spacing.xs },
  checkBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
});
