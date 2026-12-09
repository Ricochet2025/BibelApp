import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Animated, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useCanGoBack } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { createThemedStyles, spacing, onboardingAccent, onboardingBackground } from "../../theme";

const DAYS = ["M", "D", "M", "D", "F", "S", "S"];

// Platzhalter-Widget-Inhalte – echte Home-Screen-Widgets kommen später als eigenes Feature.
function getWidgets(styles: ReturnType<typeof useStyles>) {
  return [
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
}

export default function HomeWidgetsIntroScreen() {
  const styles = useStyles();
  const WIDGETS = getWidgets(styles);
  const router = useRouter();
  const canGoBack = useCanGoBack();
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
        {canGoBack ? (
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
          <LinearGradient
            colors={["#1B1A3B", "#3E2E6B", "#8A4F8F", "#E8A463"]}
            locations={[0, 0.4, 0.72, 1]}
            start={{ x: 0.15, y: 0 }}
            end={{ x: 0.85, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.mockupContent}>
            <View style={styles.lockClock}>
              <Text style={styles.lockTime}>9:41</Text>
              <Text style={styles.lockDate}>Montag, 6. Dezember</Text>
            </View>

            <Animated.View style={[styles.widgetCard, { opacity }]}>
              <View style={styles.widgetGlass}>
                <LinearGradient
                  colors={["rgba(255,255,255,0.32)", "rgba(255,255,255,0.06)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                {WIDGETS[index].render()}
              </View>
            </Animated.View>

            <View style={styles.lockBottomRow}>
              <View style={styles.lockIconCircle}>
                <Text style={styles.lockIconGlyph}>🔦</Text>
              </View>
              <View style={styles.homeIndicator} />
              <View style={styles.lockIconCircle}>
                <Text style={styles.lockIconGlyph}>📷</Text>
              </View>
            </View>
          </View>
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

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: onboardingBackground, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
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
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  lockClock: { alignItems: "center", marginBottom: spacing.md },
  lockTime: {
    fontSize: 44,
    fontWeight: "600",
    color: "#fff",
    fontFamily: Platform.select({ ios: "System", android: "sans-serif", default: "system-ui" }),
  },
  lockDate: {
    fontSize: 12,
    fontWeight: "500",
    color: "rgba(255,255,255,0.85)",
    marginTop: 2,
  },
  widgetCard: {
    width: "100%",
    borderRadius: 18,
    overflow: "hidden",
  },
  widgetGlass: {
    padding: spacing.sm + 2,
    backgroundColor: "rgba(30,24,45,0.4)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    overflow: "hidden",
  },
  widgetRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  streakBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  streakEmoji: { fontSize: 20 },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconEmoji: { fontSize: 18 },
  widgetTextCol: { flex: 1 },
  widgetEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    color: "rgba(255,255,255,0.75)",
    marginBottom: 4,
  },
  widgetBody: { fontSize: 12, lineHeight: 16, color: "#fff", fontWeight: "600" },
  dayDots: { flexDirection: "row", gap: 4 },
  dayDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  dayDotFilled: { backgroundColor: "#fff", borderColor: "#fff" },
  dayDotText: { fontSize: 8, fontWeight: "700", color: "rgba(255,255,255,0.75)" },
  dayDotTextFilled: { color: "#2E2117" },
  lockBottomRow: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingBottom: spacing.xs,
  },
  lockIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  lockIconGlyph: { fontSize: 14 },
  homeIndicator: {
    width: 70,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.7)",
    marginBottom: 10,
  },
  button: {
    backgroundColor: onboardingAccent,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#241C0C", fontSize: 16, fontWeight: "700" },
}));
