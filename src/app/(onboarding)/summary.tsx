import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, spacing } from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";
import { saveOnboardingProfile } from "../../lib/storage";

export default function SummaryScreen() {
  const router = useRouter();
  const { data } = useOnboarding();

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

const styles = StyleSheet.create({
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
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
