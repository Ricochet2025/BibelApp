import React from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useCanGoBack } from "expo-router";
import {
  createThemedStyles,
  spacing,
  onboardingAccent,
  onboardingAccentText,
  onboardingBackground,
  onboardingBorder,
} from "../../theme";

type Props = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  primaryLabel: string;
  onPrimaryPress: () => void;
  primaryDisabled?: boolean;
  onSkip?: () => void;
  skipLabel?: string;
  step?: number;
  totalSteps?: number;
  scrollable?: boolean;
};

export default function OnboardingScaffold({
  title,
  subtitle,
  children,
  primaryLabel,
  onPrimaryPress,
  primaryDisabled,
  onSkip,
  skipLabel = "Überspringen",
  step,
  totalSteps,
  scrollable = true,
}: Props) {
  const styles = useStyles();
  const router = useRouter();
  const canGoBack = useCanGoBack();

  const body = (
    <>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      <View style={styles.content}>{children}</View>
    </>
  );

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
        {step && totalSteps ? (
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(step / totalSteps) * 100}%` }]} />
          </View>
        ) : null}
      </View>
      {scrollable ? (
        <ScrollView contentContainerStyle={styles.scroll}>{body}</ScrollView>
      ) : (
        <View style={styles.scroll}>{body}</View>
      )}
      <View style={styles.footer}>
        <Pressable
          style={[styles.button, primaryDisabled && styles.buttonDisabled]}
          disabled={primaryDisabled}
          onPress={onPrimaryPress}
        >
          <Text style={styles.buttonText}>{primaryLabel}</Text>
        </Pressable>
        {onSkip ? (
          <Pressable onPress={onSkip} style={styles.skipButton} hitSlop={8}>
            <Text style={styles.skipText}>{skipLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  container: { flex: 1, backgroundColor: onboardingBackground },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.md,
  },
  backButton: { width: 28, height: 28, alignItems: "center", justifyContent: "center" },
  backIcon: { fontSize: 26, color: colors.text, fontWeight: "600" },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: onboardingBorder,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: onboardingAccent,
    borderRadius: 2,
  },
  scroll: { flexGrow: 1, padding: spacing.lg, paddingTop: spacing.lg },
  title: { fontSize: 24, fontWeight: "700", color: colors.text, marginBottom: spacing.sm },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  content: { marginTop: spacing.sm },
  footer: { padding: spacing.lg },
  button: {
    backgroundColor: onboardingAccent,
    borderRadius: 14,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: onboardingAccentText, fontSize: 16, fontWeight: "600" },
  skipButton: { marginTop: spacing.sm, alignItems: "center" },
  skipText: { color: colors.textMuted, fontSize: 14 },
}));
