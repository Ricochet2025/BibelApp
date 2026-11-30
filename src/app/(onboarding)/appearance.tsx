import React from "react";
import { Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding, ThemePreference, TextSizePreference } from "../../context/OnboardingContext";
import { spacing } from "../../theme";

const themeOptions: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "Systemeinstellung folgen" },
  { value: "light", label: "Hell" },
  { value: "dark", label: "Dunkel" },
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
      step={13}
      totalSteps={13}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/summary")}
    >
      <Text style={styles.sectionTitle}>Erscheinungsbild</Text>
      {themeOptions.map((option) => (
        <SelectableOption
          key={option.value}
          label={option.label}
          selected={data.theme === option.value}
          onPress={() => setTheme(option.value)}
        />
      ))}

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
  sectionTitle: { fontSize: 14, fontWeight: "600", color: "#7A6F63", marginBottom: spacing.sm },
  sectionTitleSpaced: { marginTop: spacing.lg },
});
