import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import { createThemedStyles, spacing } from "../../theme";

const steps = [
  { title: "Bibel lesen & durchsuchen", text: "Finde Verse, setze Lesezeichen, speichere Favoriten." },
  { title: "Geistlich wachsen", text: "Lernmodus, Erinnerungen und ein Belohnungssystem für Beständigkeit." },
  { title: "Fragen & Austausch", text: "Chat-Funktionen rund um die Bibel und persönliches Gebet." },
];

export default function IntroScreen() {
  const styles = useStyles();
  const router = useRouter();

  return (
    <OnboardingScaffold
      title="So funktioniert's"
      step={1}
      totalSteps={15}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/name")}
    >
      {steps.map((step) => (
        <View key={step.title} style={styles.step}>
          <Text style={styles.stepTitle}>{step.title}</Text>
          <Text style={styles.stepText}>{step.text}</Text>
        </View>
      ))}
    </OnboardingScaffold>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  step: { marginBottom: spacing.lg },
  stepTitle: { fontSize: 17, fontWeight: "600", color: colors.text, marginBottom: 4 },
  stepText: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
}));
