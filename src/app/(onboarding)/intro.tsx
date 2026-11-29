import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, spacing } from "../../theme";

const steps = [
  { title: "Bibel lesen & durchsuchen", text: "Finde Verse, setze Lesezeichen, speichere Favoriten." },
  { title: "Geistlich wachsen", text: "Lernmodus, Erinnerungen und ein Belohnungssystem für Beständigkeit." },
  { title: "Fragen & Austausch", text: "Chat-Funktionen rund um die Bibel und persönliches Gebet." },
];

export default function IntroScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>So funktioniert's</Text>
        {steps.map((step) => (
          <View key={step.title} style={styles.step}>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepText}>{step.text}</Text>
          </View>
        ))}
      </View>
      <Pressable style={styles.button} onPress={() => router.push("/(onboarding)/name")}>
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
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  step: { marginBottom: spacing.lg },
  stepTitle: { fontSize: 17, fontWeight: "600", color: colors.text, marginBottom: 4 },
  stepText: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
