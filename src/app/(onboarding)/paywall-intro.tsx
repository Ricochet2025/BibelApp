import React from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import PhonePreviewMockup from "../../components/onboarding/PhonePreviewMockup";
import { spacing, onboardingAccent, onboardingAccentText } from "../../theme";

const accent = onboardingAccent;
const accentText = onboardingAccentText;

export default function PaywallIntroScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Wir möchten, dass du die Psalio App kostenlos nutzen kannst</Text>
        <Text style={styles.subtitle}>
          Wir glauben, dass jeder Zugang zu Gottes Wort haben sollte – probiere alle
          Funktionen in Ruhe aus.
        </Text>
        <View style={styles.mockupWrap}>
          <PhonePreviewMockup />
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
  mockupWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    backgroundColor: accent,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: accentText, fontSize: 16, fontWeight: "700" },
});
