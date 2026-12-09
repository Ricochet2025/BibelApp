import React from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { spacing, onboardingAccent, onboardingAccentText } from "../../theme";

const accent = onboardingAccent;
const accentText = onboardingAccentText;

export default function PaywallIntroScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Wir möchten, dass du die Bibel-App kostenlos nutzen kannst</Text>
        <Text style={styles.subtitle}>
          Wir glauben, dass jeder Zugang zu Gottes Wort haben sollte – probiere alle
          Funktionen in Ruhe aus.
        </Text>
        <View style={styles.badge}>
          <Text style={styles.badgeIcon}>🎁</Text>
          <Text style={styles.badgeText}>3 Tage{"\n"}kostenlos testen</Text>
        </View>
      </View>
      <Pressable style={styles.button} onPress={() => router.push("/(onboarding)/paywall-reminder")}>
        <Text style={styles.buttonText}>Weiter</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#19181B", padding: spacing.lg, justifyContent: "space-between" },
  content: { flex: 1, justifyContent: "flex-start", paddingTop: spacing.lg },
  title: {
    fontSize: 23,
    lineHeight: 29,
    fontWeight: "700",
    color: "#F9F6ED",
    textAlign: "left",
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 21,
    color: "rgba(249,246,237,0.6)",
    textAlign: "left",
    marginBottom: spacing.xl,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: "#242226",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#3A3A3C",
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignSelf: "center",
  },
  badgeIcon: { fontSize: 36 },
  badgeText: { fontSize: 18, fontWeight: "700", color: accent, lineHeight: 24 },
  button: {
    backgroundColor: accent,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: accentText, fontSize: 16, fontWeight: "700" },
});
