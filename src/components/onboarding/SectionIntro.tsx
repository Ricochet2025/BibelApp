import React from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import SkyBackground from "./SkyBackground";
import { spacing } from "../../theme";

type Props = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  hint?: string;
  buttonLabel?: string;
  onContinue: () => void;
};

// Full-bleed "section divider" screen between groups of onboarding questions.
export default function SectionIntro({
  eyebrow,
  title,
  subtitle,
  hint,
  buttonLabel = "Weiter",
  onContinue,
}: Props) {
  const router = useRouter();

  return (
    <SkyBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          {router.canGoBack() ? (
            <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backButton}>
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
          ) : (
            <View style={styles.backButton} />
          )}
        </View>
        <View style={styles.content}>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        <Pressable style={styles.button} onPress={onContinue}>
          <Text style={styles.buttonText}>{buttonLabel}</Text>
        </Pressable>
      </SafeAreaView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  header: { height: 28, justifyContent: "center" },
  backButton: { width: 28, height: 28, justifyContent: "center" },
  backIcon: { fontSize: 26, color: "rgba(255,248,236,0.9)", fontWeight: "600" },
  content: { flex: 1, justifyContent: "center" },
  eyebrow: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2,
    color: "rgba(255,255,255,0.7)",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "700",
    color: "#FFF8EC",
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
    color: "rgba(255,248,236,0.8)",
  },
  hint: {
    fontSize: 12,
    lineHeight: 17,
    color: "rgba(255,248,236,0.6)",
    marginBottom: spacing.sm,
  },
  button: {
    backgroundColor: "#FFF8EC",
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#2E2117", fontSize: 16, fontWeight: "700" },
});
