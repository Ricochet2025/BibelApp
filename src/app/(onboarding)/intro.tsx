import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import { colors, spacing } from "../../theme";

const steps = [
  {
    icon: "💬",
    title: "KI-Chat zur Bibel",
    text: "Stelle Fragen zur Bibel und erhalte sofort verständliche Antworten.",
  },
  {
    icon: "📖",
    title: "Bibel lesen & durchsuchen",
    text: "Finde Verse, setze Lesezeichen, speichere Favoriten.",
  },
  {
    icon: "✍️",
    title: "Journal schreiben",
    text: "Halte deine Gedanken, Gebete und Erkenntnisse fest.",
  },
  {
    icon: "🌱",
    title: "Geistlich wachsen",
    text: "Lernmodus, Erinnerungen und ein Belohnungssystem für Beständigkeit.",
  },
];

export default function IntroScreen() {
  const router = useRouter();

  return (
    <OnboardingScaffold
      title="So funktioniert's"
      step={1}
      totalSteps={16}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/personalize-intro")}
    >
      {steps.map((step) => (
        <View key={step.title} style={styles.step}>
          <View style={styles.iconBadge}>
            <Text style={styles.icon}>{step.icon}</Text>
          </View>
          <View style={styles.stepTextCol}>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepText}>{step.text}</Text>
          </View>
        </View>
      ))}
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: "row", alignItems: "center", marginBottom: spacing.lg, gap: spacing.md },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: { fontSize: 22 },
  stepTextCol: { flex: 1 },
  stepTitle: { fontSize: 17, fontWeight: "600", color: colors.text, marginBottom: 2 },
  stepText: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
});
