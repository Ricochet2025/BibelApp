import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { spacing, onboardingAccent, onboardingAccentText } from "../../theme";

const accent = onboardingAccent;
const accentText = onboardingAccentText;

const MONTHS = [
  "Jan.", "Feb.", "März", "Apr.", "Mai", "Juni",
  "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez.",
];

function formatDate(date: Date) {
  return `${date.getDate()}. ${MONTHS[date.getMonth()]}`;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export default function PaywallReminderScreen() {
  const router = useRouter();
  const [reminderEnabled, setReminderEnabled] = useState(true);

  const today = new Date();
  const reminderDate = addDays(today, 2);
  const memberDate = addDays(today, 3);

  const timeline = [
    {
      icon: "✓",
      label: "App installiert",
      text: "Bereit, deinen Glauben neu zu vertiefen.",
      done: true,
    },
    {
      icon: "🔓",
      label: "Heute – Testphase startet",
      text: "Voller Zugriff, komplett kostenlos für deine ersten 3 Tage.",
    },
    {
      icon: "🔔",
      label: `${formatDate(reminderDate)} – Erinnerung`,
      text: "Wir sagen dir rechtzeitig Bescheid, bevor es losgeht.",
    },
    {
      icon: "👑",
      label: `${formatDate(memberDate)} – Mitgliedschaft beginnt`,
      text: "Deine Testphase endet, sofern du nicht vorher kündigst.",
      active: true,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>So funktioniert deine kostenlose Testphase</Text>
        <Text style={styles.subtitle}>Heute wird dir noch nichts berechnet</Text>

        <View style={styles.timeline}>
          {timeline.map((item, index) => (
            <View key={item.label} style={styles.timelineRow}>
              <View style={styles.timelineIconCol}>
                <View
                  style={[
                    styles.timelineIconBadge,
                    item.done && styles.timelineIconBadgeDone,
                    item.active && styles.timelineIconBadgeActive,
                  ]}
                >
                  <Text style={[styles.timelineIcon, item.active && styles.timelineIconActive]}>
                    {item.icon}
                  </Text>
                </View>
                {index < timeline.length - 1 ? <View style={styles.timelineLine} /> : null}
              </View>
              <View style={styles.timelineTextCol}>
                <Text style={[styles.timelineLabel, item.done && styles.timelineLabelDone]}>
                  {item.label}
                </Text>
                <Text style={styles.timelineText}>{item.text}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.reminderRow}>
          <Text style={styles.reminderLabel}>Erinnerung vor Testphasenende</Text>
          <Switch
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            trackColor={{ false: "#3A3A3C", true: accent }}
            thumbColor="#F9F6ED"
          />
        </View>
        <View style={styles.cancelCard}>
          <Text style={styles.cancelTitle}>Wie kannst du kündigen?</Text>
          <Text style={styles.cancelText}>
            Geh in dein Profil, dann Einstellungen, tippe auf Abo verwalten und wähle dort Kündigen.
          </Text>
        </View>
        <Pressable style={styles.button} onPress={() => router.push("/(onboarding)/paywall-plans")}>
          <Text style={styles.buttonText}>Für 0 € ausprobieren</Text>
        </Pressable>
        <Text style={styles.footerHint}>Weitere Details auf der nächsten Seite</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#19181B", justifyContent: "space-between" },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  title: {
    fontSize: 26,
    lineHeight: 33,
    fontWeight: "700",
    color: "#F9F6ED",
    fontFamily: "Georgia",
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(249,246,237,0.6)",
    marginBottom: spacing.xl,
  },
  timeline: {},
  timelineRow: { flexDirection: "row" },
  timelineIconCol: { alignItems: "center", width: 44 },
  timelineIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#242226",
    borderWidth: 1,
    borderColor: "#3A3A3C",
    alignItems: "center",
    justifyContent: "center",
  },
  timelineIconBadgeDone: { borderColor: "#5A5A5E" },
  timelineIconBadgeActive: { backgroundColor: accent, borderColor: accent },
  timelineIcon: { fontSize: 15, color: "#F9F6ED" },
  timelineIconActive: { color: accentText },
  timelineLine: { width: 2, flex: 1, minHeight: 28, backgroundColor: accent, marginVertical: 2 },
  timelineTextCol: { flex: 1, paddingLeft: spacing.md, paddingBottom: spacing.lg },
  timelineLabel: { fontSize: 17, fontWeight: "700", color: "#F9F6ED", marginBottom: 2 },
  timelineLabelDone: { color: "rgba(249,246,237,0.5)", textDecorationLine: "line-through" },
  timelineText: { fontSize: 14, lineHeight: 19, color: "rgba(249,246,237,0.55)" },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#242226",
    borderRadius: 18,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  reminderLabel: { fontSize: 15, color: "#F9F6ED", flex: 1, paddingRight: spacing.sm },
  cancelCard: {
    backgroundColor: "#242226",
    borderRadius: 18,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  cancelTitle: { fontSize: 15, fontWeight: "700", color: "#F9F6ED", marginBottom: 4 },
  cancelText: { fontSize: 13, lineHeight: 18, color: "rgba(249,246,237,0.6)" },
  footerHint: {
    fontSize: 12,
    color: "rgba(249,246,237,0.45)",
    textAlign: "center",
    marginTop: spacing.sm,
  },
  button: {
    backgroundColor: accent,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: accentText, fontSize: 16, fontWeight: "700" },
});
