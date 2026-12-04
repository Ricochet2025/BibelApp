import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useOnboarding } from "../../context/OnboardingContext";
import { colors, spacing } from "../../theme";

const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

// Motivations-Screen vor der Gewohnheits-Frage: zeigt den Streak-Gedanken,
// noch ohne echte Tracking-Logik – nur die Tage-Auswahl fürs Onboarding.
export default function RoutineStreakScreen() {
  const router = useRouter();
  const { data, toggleStreakDay } = useOnboarding();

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

      <View style={styles.badgeWrap}>
        <View style={styles.badge}>
          <Text style={styles.badgeNumber}>1</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Komme Gott näher – mit einer festen Routine</Text>
      </View>

      <View style={styles.daysCard}>
        <View style={styles.daysRow}>
          {DAYS.map((day) => {
            const selected = data.streakDays.includes(day);
            return (
              <Pressable key={day} onPress={() => toggleStreakDay(day)} style={styles.dayItem}>
                <Text style={styles.dayLabel}>{day}</Text>
                <View style={[styles.dayCircle, selected && styles.dayCircleSelected]}>
                  {selected ? <Text style={styles.dayCheck}>✓</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.daysHint}>Baue dir Schritt für Schritt eine Serie auf</Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={() => router.push("/(onboarding)/habit-helper")}
      >
        <Text style={styles.buttonText}>Weiter</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  header: { height: 28, justifyContent: "center" },
  backButton: { width: 28, height: 28, justifyContent: "center" },
  backIcon: { fontSize: 26, color: colors.text, fontWeight: "600" },
  badgeWrap: { alignItems: "center", marginTop: spacing.xl },
  badge: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeNumber: { fontSize: 44, fontWeight: "700", color: "#fff" },
  content: { alignItems: "center", marginTop: spacing.lg, paddingHorizontal: spacing.md },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
  daysCard: {
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  daysRow: { flexDirection: "row", justifyContent: "space-between" },
  dayItem: { alignItems: "center", gap: 6 },
  dayLabel: { fontSize: 12, fontWeight: "600", color: colors.textMuted },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircleSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
  dayCheck: { color: "#fff", fontSize: 13, fontWeight: "700" },
  daysHint: {
    marginTop: spacing.sm,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
  },
  button: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
