import { useState, type ReactNode } from "react";
import { useRouter } from "expo-router";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useOnboarding } from "../../context/OnboardingContext";
import { saveOnboardingProfile } from "../../lib/storage";
import { classicTheme, createThemedStyles, spacing } from "../../theme";

const steps = [1, 2, 3, 4, 5, 6, 7, 8];

export function useFinishOnboarding() {
  const router = useRouter();
  const { data } = useOnboarding();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function finish() {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await saveOnboardingProfile({
        name: data.name.trim(),
        source: data.source,
        religiousDataConsent: false,
        denomination: "",
        translation: "luther1912",
        wordFamiliarity: "",
        faithStage: "",
        contentTypes: [],
        goals: data.goals,
        calendar: data.calendar,
        traditions: data.traditions,
        scriptureInterests: data.scriptureInterests,
        profileSyncEnabled: data.profileSyncEnabled,
        traditionsSyncEnabled: data.profileSyncEnabled && data.traditionsSyncEnabled,
        interests: [],
        strugglingWith: [],
        gratefulFor: [],
        streakDays: [],
        habitHelper: [],
        theme: classicTheme.id,
        appearance: data.appearance,
        iconStyle: "klassisch",
        textSize: data.textSize,
        notificationCount: 0,
        notificationStartTime: "09:00",
        notificationEndTime: "22:00",
        notificationPermissionGranted: false,
        completedAt: new Date().toISOString(),
      });
      router.replace({ pathname: "/chatfreigabe", params: { einstieg: "1" } });
    } catch {
      setError("Die Einstellungen konnten nicht gespeichert werden. Versuche es bitte erneut.");
      setSaving(false);
    }
  }
  return { finish, saving, error };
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
  error?: string;
};

export function ClassicStep({ step, title, detail, children, onNext, nextLabel = "Weiter", onSkip,
  skipLabel = "Überspringen", busy, error }: StepProps) {
  const styles = useStyles();
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.step}>
          <View style={styles.nav}>
            {step > 1 && <Pressable onPress={() => router.back()} accessibilityRole="button"
              accessibilityLabel="Vorheriger Schritt" style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>}
            <Text style={styles.meta}>Schritt {step} von {steps.length}</Text>
            {onSkip && <Pressable disabled={busy} onPress={onSkip} accessibilityRole="button" style={styles.skip}>
              <Text style={styles.skipText}>{skipLabel}</Text>
            </Pressable>}
          </View>
          <View style={styles.progress} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {steps.map((n) => <View key={n} style={[styles.track, n <= step && styles.filled]} />)}
          </View>
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          {detail && <Text style={styles.detail}>{detail}</Text>}
          {children}
          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          <Pressable accessibilityRole="button" disabled={busy} onPress={onNext}
            style={({ pressed }) => [styles.primary, (pressed || busy) && { opacity: 0.8 }]}>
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
  progress: { flexDirection: "row", gap: 5, marginBottom: spacing.xl },
  track: { height: 3, borderRadius: 3, backgroundColor: colors.border, flex: 1 },
  filled: { backgroundColor: colors.primary },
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
