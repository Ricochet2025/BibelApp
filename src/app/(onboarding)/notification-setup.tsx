import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import { colors, spacing } from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";
import { saveOnboardingProfile } from "../../lib/storage";

function defaultTimes(count: number): Date[] {
  const base = [8, 13, 18, 21, 22];
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setHours(base[i] ?? 9 + i * 3, 0, 0, 0);
    return d;
  });
}

export default function NotificationSetupScreen() {
  const router = useRouter();
  const { data } = useOnboarding();
  const [count, setCount] = useState(2);
  const [times, setTimes] = useState<Date[]>(defaultTimes(2));
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function changeCount(delta: number) {
    const next = Math.min(5, Math.max(1, count + delta));
    setCount(next);
    setTimes((prev) => {
      if (next > prev.length) {
        return [...prev, ...defaultTimes(next).slice(prev.length)];
      }
      return prev.slice(0, next);
    });
  }

  async function finish() {
    await saveOnboardingProfile({
      name: data.name,
      source: data.source,
      notificationCount: count,
      notificationTimes: times.map(
        (t) => `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`
      ),
      completedAt: new Date().toISOString(),
    });
    router.replace("/(tabs)");
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Wie viele Benachrichtigungen möchtest du am Tag?</Text>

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
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(_, selected) => {
              if (selected) {
                setTimes((prev) =>
                  prev.map((t, i) => (i === editingIndex ? selected : t))
                );
              }
              if (Platform.OS === "android") setEditingIndex(null);
            }}
          />
        )}
      </View>

      <Pressable style={styles.button} onPress={finish}>
        <Text style={styles.buttonText}>Fertig</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "space-between",
    padding: spacing.lg,
  },
  content: { flex: 1, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "700", color: colors.text, marginBottom: spacing.lg },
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
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
