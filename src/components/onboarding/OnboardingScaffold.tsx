import React from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme";

type Props = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  primaryLabel: string;
  onPrimaryPress: () => void;
  primaryDisabled?: boolean;
  onSkip?: () => void;
  skipLabel?: string;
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
}: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <View style={styles.content}>{children}</View>
      </ScrollView>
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.lg, paddingTop: spacing.xl },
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
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  skipButton: { marginTop: spacing.sm, alignItems: "center" },
  skipText: { color: colors.textMuted, fontSize: 14 },
});
