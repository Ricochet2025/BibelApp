import { type ReactNode } from "react";
import { useRouter } from "expo-router";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { onboardingSteps } from "../../lib/onboardingDraft";
import { classicTheme, createThemedStyles, spacing } from "../../theme";

export function useOnboardingBack(step: number) {
  const router = useRouter();
  return () => {
    const previous = onboardingSteps[step - 2];
    if (previous) router.dismissTo(`/(onboarding)/${previous}`);
  };
}

type StepProps = {
  step: number;
  title: string;
  detail?: string;
  children?: ReactNode;
  onNext: () => void;
  nextLabel?: string;
  onSkip?: () => void;
  skipLabel?: string;
  busy?: boolean;
  nextDisabled?: boolean;
  error?: string;
};

export function ClassicStep({ step, title, detail, children, onNext, nextLabel = "Weiter", onSkip,
  skipLabel = "Überspringen", busy, nextDisabled, error }: StepProps) {
  const styles = useStyles();
  const back = useOnboardingBack(step);
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.step}>
          <View style={styles.nav}>
            {step > 1 && <Pressable onPress={back} accessibilityRole="button"
              accessibilityLabel="Vorheriger Schritt" style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>}
            <Text style={styles.meta}>Schritt {step} von {onboardingSteps.length}</Text>
            {onSkip && <Pressable disabled={busy} onPress={onSkip} accessibilityRole="button" style={styles.skip}>
              <Text style={styles.skipText}>{skipLabel}</Text>
            </Pressable>}
          </View>
          <View style={styles.progress} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <View style={[styles.filled, { width: `${100 * step / onboardingSteps.length}%` }]} />
          </View>
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          {detail && <Text style={styles.detail}>{detail}</Text>}
          {children}
          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          <Pressable accessibilityRole="button" disabled={busy || nextDisabled} onPress={onNext}
            style={({ pressed }) => [styles.primary, (busy || nextDisabled) ? { opacity: 0.45 } : pressed && { opacity: 0.8 }]}>
            <Text style={styles.primaryText}>{busy ? "Wird gespeichert …" : nextLabel}</Text>
            <Text accessible={false} style={styles.primaryText}>→</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Choice({ label, detail, selected, onPress, multiple = false }: {
  label: string; detail?: string; selected: boolean; onPress: () => void; multiple?: boolean;
}) {
  const styles = useStyles();
  return (
    <Pressable accessibilityLabel={label} accessibilityHint={detail} accessibilityRole={multiple ? "checkbox" : "radio"} aria-checked={selected}
      onPress={onPress} style={[styles.choice, selected && styles.choiceSelected]}>
      <View style={styles.choiceBody}><Text style={styles.choiceText}>{label}</Text>
        {detail && <Text style={styles.choiceDetail}>{detail}</Text>}</View>
      <View style={[styles.check, !multiple && { borderRadius: 12 }, selected && styles.checkSelected]}>
        {selected && <Text accessible={false} style={styles.mark}>✓</Text>}
      </View>
    </Pressable>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  step: { width: "100%", maxWidth: 620, alignSelf: "center", flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  nav: { flexDirection: "row", alignItems: "center", minHeight: 48, gap: spacing.sm },
  back: { justifyContent: "center", minWidth: 34, minHeight: 44 },
  backText: { fontSize: 28, color: colors.primary },
  meta: { color: colors.textMuted, fontSize: 13, fontWeight: "600", flex: 1 },
  skip: { minHeight: 44, justifyContent: "center" },
  skipText: { color: colors.primary, fontSize: 14, textDecorationLine: "underline" },
  progress: { height: 3, borderRadius: 3, backgroundColor: colors.border, marginBottom: spacing.xl },
  filled: { height: 3, borderRadius: 3, backgroundColor: colors.primary },
  title: { color: colors.primaryDark, fontSize: 39, fontFamily: classicTheme.serif, marginBottom: spacing.md },
  detail: { color: colors.textMuted, fontSize: 16, lineHeight: 24, marginBottom: spacing.lg },
  primary: { marginTop: spacing.lg, minHeight: 52, borderRadius: 12, paddingVertical: 14,
    paddingHorizontal: 18, backgroundColor: colors.primary, flexDirection: "row", gap: 12,
    alignItems: "center", justifyContent: "space-between" },
  primaryText: { color: colors.light, fontSize: 16, fontWeight: "700" },
  error: { marginTop: 12, color: colors.danger },
  choice: { minHeight: 50, borderColor: colors.border, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14,
    paddingVertical: 11, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 10 },
  choiceSelected: { backgroundColor: colors.sage, borderColor: colors.primary },
  choiceBody: { flex: 1 },
  choiceDetail: { marginTop: 2, color: colors.textMuted, fontSize: 13 },
  choiceText: { color: colors.text, fontSize: 16 },
  check: { width: 21, height: 21, borderWidth: 1, borderColor: colors.textMuted, borderRadius: 5,
    alignItems: "center", justifyContent: "center" },
  checkSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  mark: { fontSize: 14, lineHeight: 17, color: colors.light, fontWeight: "bold" },
}));
