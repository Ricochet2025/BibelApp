import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { createThemedStyles, spacing } from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";
import { saveOnboardingProfile } from "../../lib/storage";

export default function SummaryScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { data } = useOnboarding();

  async function finish() {
    await saveOnboardingProfile({
      name: data.name,
      source: data.source,
      religiousDataConsent: data.religiousDataConsent,
      denomination: data.religiousDataConsent ? data.denomination : "",
      translation: data.religiousDataConsent ? data.translation : "",
      faithStage: data.religiousDataConsent ? data.faithStage : "",
      goals: data.religiousDataConsent ? data.goals : [],
      interests: data.religiousDataConsent ? data.interests : [],
      theme: data.theme,
      appearance: data.appearance,
      iconStyle: data.iconStyle,
      textSize: data.textSize,
      notificationCount: data.notificationCount,
      notificationTimes: data.notificationTimes,
      completedAt: new Date().toISOString(),
    });
    router.replace("/(tabs)");
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
          Schön, dich kennenzulernen{data.name ? `, ${data.name}` : ""}!
        </Text>
        <Text style={styles.subtitle}>
          Dein Profil ist eingerichtet. Du kannst alle Angaben jederzeit in den
          Einstellungen anpassen oder löschen.
        </Text>
      </View>
      <Pressable style={styles.button} onPress={finish}>
        <Text style={styles.buttonText}>Zur Bibel-App</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "space-between",
    padding: spacing.lg,
  },
  content: { flex: 1, justifyContent: "center" },
  title: { fontSize: 26, fontWeight: "700", color: colors.text, marginBottom: spacing.sm },
  subtitle: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: colors.light, fontSize: 16, fontWeight: "600" },
}));
