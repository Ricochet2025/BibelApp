import React from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import SkyBackground from "../../components/onboarding/SkyBackground";
import { createThemedStyles, spacing } from "../../theme";

// Bookend-Screen: zeigt den Mehrwert von Sperrbildschirm-Erinnerungen, bevor die
// Benachrichtigungen eingerichtet werden. Noch keine echte Widget-Funktion – reine Vorschau.
export default function LockscreenIntroScreen() {
  const styles = useStyles();
  const router = useRouter();

  return (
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

      <View style={styles.mockupWrap}>
        <View style={styles.mockup}>
          <SkyBackground topColor="#2E2117" bottomColor="#E6B673">
            <View style={styles.mockupContent}>
              <Text style={styles.mockupDate}>Mo., 1. Jan</Text>
              <Text style={styles.mockupTime}>7:00</Text>
              <Text style={styles.mockupVerse}>
                „Dein Wort ist meines Fußes Leuchte und ein Licht auf meinem Wege.“
              </Text>
            </View>
          </SkyBackground>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Bringe deinen Glauben auf den Sperrbildschirm</Text>
        <Text style={styles.subtitle}>
          Mit einem Sperrbildschirm-Widget hast du einen Vers oder eine Erinnerung immer im Blick.
        </Text>
      </View>

      <Pressable style={styles.button} onPress={() => router.push("/(onboarding)/notification-setup")}>
        <Text style={styles.buttonText}>Weiter</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  header: { height: 28, justifyContent: "center" },
  backButton: { width: 28, height: 28, justifyContent: "center" },
  backIcon: { fontSize: 26, color: colors.text, fontWeight: "600" },
  mockupWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  mockup: {
    width: 200,
    height: 300,
    borderRadius: 32,
    borderWidth: 6,
    borderColor: "#201A14",
    overflow: "hidden",
  },
  mockupContent: {
    flex: 1,
    alignItems: "center",
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  mockupDate: { color: "rgba(255,248,236,0.85)", fontSize: 13, fontWeight: "600" },
  mockupTime: {
    color: "#FFF8EC",
    fontSize: 52,
    fontWeight: "700",
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    marginTop: 2,
  },
  mockupVerse: {
    color: "rgba(255,248,236,0.9)",
    fontSize: 12,
    lineHeight: 17,
    textAlign: "center",
    marginTop: spacing.lg,
  },
  content: { alignItems: "center", marginBottom: spacing.lg },
  title: {
    fontSize: 23,
    lineHeight: 29,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textMuted, textAlign: "center" },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: colors.light, fontSize: 16, fontWeight: "700" },
}));
