import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, spacing } from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";

export default function SummaryScreen() {
  const router = useRouter();
  const { data } = useOnboarding();

  function next() {
    router.push("/(onboarding)/source");
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
          Schön, dich kennenzulernen{data.name ? `, ${data.name}` : ""}!
        </Text>
        <Text style={styles.subtitle}>
          In den folgenden Fragen lernen wir dich noch etwas besser kennen, damit du
          das beste Erlebnis mit der App bekommst.
        </Text>
      </View>
      <Pressable style={styles.button} onPress={next}>
        <Text style={styles.buttonText}>Weiter</Text>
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
