import React from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, spacing } from "../../theme";

const timeline = [
  { icon: "🔓", label: "Heute", text: "Voller Zugriff auf alle Funktionen der Bibel-App." },
  { icon: "🔔", label: "In 2 Tagen", text: "Wir erinnern dich per Nachricht, bevor es losgeht." },
  { icon: "💳", label: "In 3 Tagen", text: "Beginn der Zahlung – jederzeit vorher kündbar." },
];

export default function PaywallReminderScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Wir erinnern dich,{"\n"}bevor es losgeht</Text>
        <Text style={styles.subtitle}>
          24 Stunden bevor deine kostenlose Testphase endet, informieren wir dich –
          ganz ohne Überraschungen.
        </Text>
        <View style={styles.timeline}>
          {timeline.map((item, index) => (
            <View key={item.label} style={styles.timelineRow}>
              <View style={styles.timelineIconCol}>
                <View style={styles.timelineIconBadge}>
                  <Text style={styles.timelineIcon}>{item.icon}</Text>
                </View>
                {index < timeline.length - 1 ? <View style={styles.timelineLine} /> : null}
              </View>
              <View style={styles.timelineTextCol}>
                <Text style={styles.timelineLabel}>{item.label}</Text>
                <Text style={styles.timelineText}>{item.text}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
      <Pressable style={styles.button} onPress={() => router.push("/(onboarding)/paywall-plans")}>
        <Text style={styles.buttonText}>Weiter</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, justifyContent: "space-between" },
  content: { flex: 1, justifyContent: "center" },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700",
    color: colors.text,
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.textMuted,
    marginBottom: spacing.xl,
  },
  timeline: {},
  timelineRow: { flexDirection: "row" },
  timelineIconCol: { alignItems: "center", width: 48 },
  timelineIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.sage,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineIcon: { fontSize: 18 },
  timelineLine: { width: 2, flex: 1, minHeight: 32, backgroundColor: colors.border, marginVertical: 2 },
  timelineTextCol: { flex: 1, paddingLeft: spacing.md, paddingBottom: spacing.lg },
  timelineLabel: { fontSize: 15, fontWeight: "700", color: colors.text, marginBottom: 2 },
  timelineText: { fontSize: 14, lineHeight: 19, color: colors.textMuted },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
