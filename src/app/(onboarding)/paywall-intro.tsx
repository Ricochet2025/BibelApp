import React from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, spacing } from "../../theme";

export default function PaywallIntroScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Nutze die Bibel-App{"\n"}komplett kostenlos</Text>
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
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, justifyContent: "space-between" },
  content: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.textMuted,
    textAlign: "center",
    marginBottom: spacing.xl,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.sage,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  badgeIcon: { fontSize: 36 },
  badgeText: { fontSize: 18, fontWeight: "700", color: colors.primary, lineHeight: 24 },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
