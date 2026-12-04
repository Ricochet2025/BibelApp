import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import SkyBackground from "../../components/onboarding/SkyBackground";
import { colors, spacing } from "../../theme";

const DAYS = ["M", "D", "M", "D", "F", "S", "S"];

// Platzhalter-Widget-Inhalte – echte Home-Screen-Widgets kommen später als eigenes Feature.
const WIDGETS = [
  {
    key: "streak",
    render: () => (
      <View style={styles.widgetRow}>
        <View style={styles.streakBadge}>
          <Text style={styles.streakEmoji}>🔥</Text>
        </View>
        <View style={styles.widgetTextCol}>
          <Text style={styles.widgetEyebrow}>5 TAGE SERIE</Text>
          <View style={styles.dayDots}>
            {DAYS.map((d, i) => (
              <View key={i} style={[styles.dayDot, i < 5 && styles.dayDotFilled]}>
                <Text style={[styles.dayDotText, i < 5 && styles.dayDotTextFilled]}>{d}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    ),
  },
  {
    key: "verse",
    render: () => (
      <View style={styles.widgetRow}>
        <View style={styles.iconBadge}>
          <Text style={styles.iconEmoji}>📖</Text>
        </View>
        <View style={styles.widgetTextCol}>
          <Text style={styles.widgetEyebrow}>VERS DES TAGES</Text>
          <Text style={styles.widgetBody} numberOfLines={2}>
            „Sei getrost und unverzagt …“ – Platzhaltervers
          </Text>
        </View>
      </View>
    ),
  },
  {
    key: "devotional",
    render: () => (
      <View style={styles.widgetRow}>
        <View style={styles.iconBadge}>
          <Text style={styles.iconEmoji}>✓</Text>
        </View>
        <View style={styles.widgetTextCol}>
          <Text style={styles.widgetEyebrow}>HEUTIGE ANDACHT</Text>
          <Text style={styles.widgetBody} numberOfLines={2}>
            Titel-Platzhalter für die tägliche Andacht
          </Text>
        </View>
      </View>
    ),
  },
];

export default function HomeWidgetsIntroScreen() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start(() => {
        setIndex((i) => (i + 1) % WIDGETS.length);
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }).start();
      });
    }, 2400);
    return () => clearInterval(interval);
  }, [opacity]);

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

      <View style={styles.content}>
        <Text style={styles.title}>Bringe deinen Glauben auf den Home-Bildschirm</Text>
        <Text style={styles.subtitle}>
          Füge ein Widget hinzu und behalte Vers, Serie oder Andacht immer im Blick –
          ganz ohne die App zu öffnen.
        </Text>
      </View>

      <View style={styles.mockupWrap}>
        <View style={styles.mockup}>
          <SkyBackground topColor="#2E2117" bottomColor="#E6B673">
            <View style={styles.mockupContent}>
              <Animated.View style={[styles.widgetCard, { opacity }]}>
                {WIDGETS[index].render()}
              </Animated.View>
            </View>
          </SkyBackground>
        </View>
      </View>

      <Pressable
        style={styles.button}
        onPress={() => router.push("/(onboarding)/notification-setup")}
      >
        <Text style={styles.buttonText}>Weiter</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  header: { height: 28, justifyContent: "center" },
  backButton: { width: 28, height: 28, justifyContent: "center" },
  backIcon: { fontSize: 26, color: colors.text, fontWeight: "600" },
  content: { alignItems: "center", marginTop: spacing.md, marginBottom: spacing.lg },
  title: {
    fontSize: 23,
    lineHeight: 29,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textMuted, textAlign: "center" },
  mockupWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  mockup: {
    width: 220,
    height: 320,
    borderRadius: 32,
    borderWidth: 6,
    borderColor: "#201A14",
    overflow: "hidden",
  },
  mockupContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  widgetCard: {
    width: "100%",
    backgroundColor: "rgba(253,251,246,0.96)",
    borderRadius: 18,
    padding: spacing.sm + 2,
  },
  widgetRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  streakBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1E4C8",
    alignItems: "center",
    justifyContent: "center",
  },
  streakEmoji: { fontSize: 20 },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F1E4C8",
    alignItems: "center",
    justifyContent: "center",
  },
  iconEmoji: { fontSize: 18 },
  widgetTextCol: { flex: 1 },
  widgetEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.textMuted,
    marginBottom: 4,
  },
  widgetBody: { fontSize: 12, lineHeight: 16, color: colors.text, fontWeight: "600" },
  dayDots: { flexDirection: "row", gap: 4 },
  dayDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  dayDotFilled: { backgroundColor: colors.accent, borderColor: colors.accent },
  dayDotText: { fontSize: 8, fontWeight: "700", color: colors.textMuted },
  dayDotTextFilled: { color: "#fff" },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
