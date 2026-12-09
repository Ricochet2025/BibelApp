import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform, Animated, Easing } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useCanGoBack } from "expo-router";
import * as Speech from "expo-speech";
import { createThemedStyles, spacing, onboardingAccent, onboardingAccentText, onboardingBackground, onboardingBorder, onboardingSurface } from "../../theme";

const EXAMPLE_QUESTION = "Wie finde ich inneren Frieden?";
const ANSWER_INTRO = "Frieden beginnt oft damit, loszulassen und zu vertrauen.";
const ANSWER_VERSE = "„Den Frieden lasse ich euch, meinen Frieden gebe ich euch … Euer Herz erschrecke nicht und fürchte sich nicht.“";
const ANSWER_REFERENCE = "Johannes 14,27";
const SPOKEN_TEXT = `${ANSWER_INTRO} ${ANSWER_VERSE} ${ANSWER_REFERENCE}.`;

type Phase = "idle" | "loading" | "answered";

function LoadingDots() {
  const styles = useStyles();
  const [dots] = useState(() => [0, 1, 2].map(() => new Animated.Value(0.3)));

  useEffect(() => {
    const animations = dots.map((dot, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 160),
          Animated.timing(dot, { toValue: 1, duration: 320, easing: Easing.ease, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 320, easing: Easing.ease, useNativeDriver: true }),
        ])
      )
    );
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, [dots]);

  return (
    <View style={styles.loadingRow}>
      {dots.map((dot, index) => (
        <Animated.View key={index} style={[styles.loadingDot, { opacity: dot }]} />
      ))}
    </View>
  );
}

export default function BibleChatDemoScreen() {
  const styles = useStyles();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const [phase, setPhase] = useState<Phase>("idle");
  const [speaking, setSpeaking] = useState(false);
  const [hasListened, setHasListened] = useState(false);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  function sendQuestion() {
    setPhase("loading");
    setTimeout(() => setPhase("answered"), 1600);
  }

  function toggleListen() {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    Speech.speak(SPOKEN_TEXT, {
      language: "de-DE",
      pitch: 0.85,
      rate: 0.82,
      onDone: () => {
        setSpeaking(false);
        setHasListened(true);
      },
      onStopped: () => setSpeaking(false),
      onError: () => {
        setSpeaking(false);
        setHasListened(true);
      },
    });
  }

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
        <Text style={styles.title}>Erlebe die Bibel hautnah</Text>
        <Text style={styles.subtitle}>
          Höre berühmte Verse und Gebete, so wie du es möchtest.
        </Text>
      </View>

      <View style={styles.chatCard}>
        <View style={styles.userBubbleRow}>
          <View style={styles.userBubble}>
            <Text style={styles.userBubbleText}>{EXAMPLE_QUESTION}</Text>
          </View>
        </View>

        {phase === "idle" && (
          <Pressable style={styles.sendButton} onPress={sendQuestion}>
            <Text style={styles.sendButtonText}>Frage senden</Text>
          </Pressable>
        )}

        {phase === "loading" && (
          <View style={styles.aiBubble}>
            <LoadingDots />
          </View>
        )}

        {phase === "answered" && (
          <View style={styles.aiBubble}>
            <Text style={styles.aiText}>{ANSWER_INTRO}</Text>
            <Text style={styles.aiVerse}>{ANSWER_VERSE}</Text>
            <Text style={styles.aiReference}>{ANSWER_REFERENCE}</Text>

            <Pressable style={styles.listenRow} onPress={toggleListen}>
              <View style={styles.playButton}>
                <Text style={styles.playIcon}>{speaking ? "❚❚" : "▶"}</Text>
              </View>
              <Text style={styles.listenLabel}>
                {hasListened ? "Noch einmal anhören" : speaking ? "Wird vorgelesen …" : "🔊 Antwort anhören"}
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      <Pressable
        style={[styles.button, !hasListened && styles.buttonDisabled]}
        disabled={!hasListened}
        onPress={() => router.push("/(onboarding)/paywall-intro")}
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
  content: { marginTop: spacing.md, marginBottom: spacing.lg },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "700",
    color: colors.text,
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    marginBottom: spacing.sm,
  },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textMuted },
  chatCard: {
    flex: 1,
    backgroundColor: onboardingSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: onboardingBorder,
    padding: spacing.lg,
    gap: spacing.md,
  },
  userBubbleRow: { alignItems: "flex-end" },
  userBubble: {
    backgroundColor: onboardingAccent,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    maxWidth: "85%",
  },
  userBubbleText: { color: onboardingAccentText, fontSize: 15, fontWeight: "600" },
  sendButton: {
    alignSelf: "flex-end",
    backgroundColor: onboardingBackground,
    borderWidth: 1,
    borderColor: onboardingAccent,
    borderRadius: 14,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
  },
  sendButtonText: { color: onboardingAccent, fontSize: 15, fontWeight: "700" },
  aiBubble: {
    backgroundColor: onboardingBackground,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: onboardingBorder,
    padding: spacing.md,
    gap: spacing.sm,
  },
  loadingRow: { flexDirection: "row", gap: 6, paddingVertical: spacing.xs },
  loadingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: onboardingAccent },
  aiText: { fontSize: 15, lineHeight: 21, color: colors.text },
  aiVerse: {
    fontSize: 16,
    lineHeight: 23,
    fontStyle: "italic",
    color: colors.text,
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
  },
  aiReference: { fontSize: 13, color: onboardingAccent, fontWeight: "700" },
  listenRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: spacing.xs },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: onboardingAccent,
    alignItems: "center",
    justifyContent: "center",
  },
  playIcon: { color: onboardingAccentText, fontSize: 14, fontWeight: "700" },
  listenLabel: { fontSize: 14, fontWeight: "600", color: colors.text },
  button: {
    backgroundColor: onboardingAccent,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginTop: spacing.lg,
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: onboardingAccentText, fontSize: 16, fontWeight: "700" },
}));
