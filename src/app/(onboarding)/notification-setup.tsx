import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { useRouter } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import { createThemedStyles, spacing, useClassicScheme } from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";

const MAX_NOTIFICATIONS = 15;

function defaultTimes(count: number): Date[] {
  const base = [8, 10, 12, 13, 15, 17, 18, 19, 20, 21, 21, 22, 22, 22, 22];
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setHours(base[i] ?? 9, (i % 2) * 30, 0, 0);
    return d;
  });
}

export default function NotificationSetupScreen() {
  const styles = useStyles();
  const scheme = useClassicScheme();
  const router = useRouter();
  const { setNotifications } = useOnboarding();
  const [count, setCount] = useState(2);
  const [times, setTimes] = useState<Date[]>(defaultTimes(2));
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function changeCount(delta: number) {
    const next = Math.min(MAX_NOTIFICATIONS, Math.max(1, count + delta));
    setCount(next);
    setTimes((prev) => {
      if (next > prev.length) {
        return [...prev, ...defaultTimes(next).slice(prev.length)];
      }
      return prev.slice(0, next);
    });
  }

  function next() {
    setNotifications(
      count,
      times.map(
        (t) => `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`
      )
    );
    router.push("/(onboarding)/summary");
  }

  return (
    <OnboardingScaffold
      title="Wie viele Benachrichtigungen möchtest du am Tag?"
      subtitle="Bis zu 15 Erinnerungen – wähle, was für dich passt."
      step={15}
      totalSteps={15}
      primaryLabel="Weiter"
      onPrimaryPress={next}
    >
      <View style={styles.counterRow}>
        <Pressable style={styles.counterButton} onPress={() => changeCount(-1)}>
          <Text style={styles.counterButtonText}>−</Text>
        </Pressable>
        <Text style={styles.counterValue}>{count}</Text>
        <Pressable style={styles.counterButton} onPress={() => changeCount(1)}>
          <Text style={styles.counterButtonText}>+</Text>
        </Pressable>
      </View>

      <Text style={styles.subtitle}>Uhrzeiten</Text>
      {times.map((time, index) => (
        <Pressable
          key={index}
          style={styles.timeRow}
          onPress={() => setEditingIndex(editingIndex === index ? null : index)}
        >
          <Text style={styles.timeLabel}>Erinnerung {index + 1}</Text>
          <Text style={styles.timeValue}>
            {String(time.getHours()).padStart(2, "0")}:
            {String(time.getMinutes()).padStart(2, "0")}
          </Text>
        </Pressable>
      ))}

      {editingIndex !== null && (
        <DateTimePicker
          value={times[editingIndex]}
          mode="time"
          themeVariant={scheme}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, selected) => {
            if (selected) {
              setTimes((prev) => prev.map((t, i) => (i === editingIndex ? selected : t)));
            }
            if (Platform.OS === "android") setEditingIndex(null);
          }}
        />
      )}
    </OnboardingScaffold>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  counterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  counterButtonText: { fontSize: 22, color: colors.primary, fontWeight: "700" },
  counterValue: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    marginHorizontal: spacing.lg,
  },
  subtitle: { fontSize: 15, fontWeight: "600", color: colors.textMuted, marginBottom: spacing.sm },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  timeLabel: { fontSize: 15, color: colors.text },
  timeValue: { fontSize: 15, fontWeight: "600", color: colors.primary },
}));
