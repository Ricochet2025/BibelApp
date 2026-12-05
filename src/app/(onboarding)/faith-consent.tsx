import React from "react";
import { Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import { useOnboarding } from "../../context/OnboardingContext";
import { createThemedStyles, spacing } from "../../theme";

export default function FaithConsentScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { setReligiousDataConsent } = useOnboarding();

  return (
    <OnboardingScaffold
      title="Ein paar Fragen zu deinem Glauben"
      subtitle="Damit wir dir passende Inhalte, Übersetzungen und Empfehlungen zeigen können, würden wir dir gerne ein paar optionale Fragen zu deiner Konfession und deinem Glauben stellen."
      step={5}
      totalSteps={15}
      primaryLabel="Ja, Fragen zeigen"
      onPrimaryPress={() => {
        setReligiousDataConsent(true);
        router.push("/(onboarding)/denomination");
      }}
      onSkip={() => {
        setReligiousDataConsent(false);
        router.push("/(onboarding)/goals-intro");
      }}
      skipLabel="Lieber überspringen"
    >
      <Text style={styles.note}>
        Diese Angaben sind komplett freiwillig und werden nur lokal auf deinem Gerät
        gespeichert – nicht an uns oder Dritte übertragen. Du kannst bei jeder Frage
        auch „Lieber nicht sagen&rdquo; wählen und das Ganze jederzeit in den Einstellungen
        ändern oder löschen.
      </Text>
    </OnboardingScaffold>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  note: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
  },
}));
