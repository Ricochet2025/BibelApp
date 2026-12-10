import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { useRouter } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import {
  createThemedStyles,
  spacing,
  useClassicScheme,
  onboardingAccent,
  onboardingBackground,
  onboardingSurface,
  onboardingBorder,
} from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";

const MAX_NOTIFICATIONS = 15;
const MIN_NOTIFICATIONS = 1;

function parseTime(value: string): Date {
  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export default function NotificationSetupScreen() {
  const styles = useStyles();
  const scheme = useClassicScheme();
  const router = useRouter();
  const { data, setNotificationCount, setNotificationWindow, setNotificationPermissionGranted } =
    useOnboarding();
  const [count, setCount] = useState(data.notificationCount);
  const [startTime, setStartTime] = useState(() => parseTime(data.notificationStartTime));
  const [endTime, setEndTime] = useState(() => parseTime(data.notificationEndTime));
  const [editing, setEditing] = useState<"start" | "end" | null>(null);
  const [requesting, setRequesting] = useState(false);

  function changeCount(delta: number) {
    setCount((c) => Math.min(MAX_NOTIFICATIONS, Math.max(MIN_NOTIFICATIONS, c + delta)));
  }

  async function allowAndSave() {
    setNotificationCount(count);
    setNotificationWindow(formatTime(startTime), formatTime(endTime));

    setRequesting(true);
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      setNotificationPermissionGranted(finalStatus === "granted");
    } catch {
      // Web-Preview & nicht unterstützte Plattformen: ohne native Berechtigung fortfahren.
      setNotificationPermissionGranted(false);
    } finally {
      setRequesting(false);
      router.push("/(onboarding)/bible-chat-demo");
    }
  }

  return (
    <OnboardingScaffold
      title="Lass Gott dich zur richtigen Zeit finden"
      subtitle="Kurze Momente der Besinnung können viel für deinen Glauben bewirken. Du kannst die Häufigkeit der Benachrichtigungen hinzufügen."
      step={13}
      totalSteps={13}
      primaryLabel={requesting ? "Einen Moment …" : "Erlauben & speichern"}
      primaryDisabled={requesting}
      onPrimaryPress={allowAndSave}
    >
      <View style={styles.counterRow}>
        <Text style={styles.counterCaption}>Benachrichtigungen</Text>
        <View style={styles.counterControls}>
          <Pressable style={styles.counterButton} onPress={() => changeCount(-1)}>
            <Text style={styles.counterButtonText}>−</Text>
          </Pressable>
          <Text style={styles.counterValue}>{count}x</Text>
          <Pressable style={styles.counterButton} onPress={() => changeCount(1)}>
            <Text style={styles.counterButtonText}>+</Text>
          </Pressable>
        </View>
      </View>

      <Pressable
        style={styles.timeRow}
        onPress={() => setEditing(editing === "start" ? null : "start")}
      >
        <Text style={styles.timeLabel}>Start um</Text>
        <Text style={styles.timeValue}>{formatTime(startTime)}</Text>
      </Pressable>
      {editing === "start" && (
        <DateTimePicker
          value={startTime}
          mode="time"
          themeVariant={scheme}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, selected) => {
            if (selected) setStartTime(selected);
            if (Platform.OS === "android") setEditing(null);
          }}
        />
      )}

      <Pressable
        style={styles.timeRow}
        onPress={() => setEditing(editing === "end" ? null : "end")}
      >
        <Text style={styles.timeLabel}>Ende um</Text>
        <Text style={styles.timeValue}>{formatTime(endTime)}</Text>
      </Pressable>
      {editing === "end" && (
        <DateTimePicker
          value={endTime}
          mode="time"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, selected) => {
            if (selected) setEndTime(selected);
            if (Platform.OS === "android") setEditing(null);
          }}
        />
      )}
    </OnboardingScaffold>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  counterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: onboardingBorder,
    borderRadius: 12,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: onboardingSurface,
  },
  counterCaption: { fontSize: 15, color: colors.text },
  counterControls: { flexDirection: "row", alignItems: "center" },
  counterButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: onboardingBackground,
    borderWidth: 1,
    borderColor: onboardingBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  counterButtonText: { fontSize: 18, color: onboardingAccent, fontWeight: "700" },
  counterValue: { fontSize: 17, fontWeight: "700", color: colors.text, marginHorizontal: spacing.md },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: onboardingBorder,
    borderRadius: 12,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: onboardingSurface,
  },
  timeLabel: { fontSize: 15, color: colors.text },
  timeValue: { fontSize: 15, fontWeight: "600", color: onboardingAccent },
}));
