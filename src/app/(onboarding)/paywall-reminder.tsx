import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Choice, ClassicStep } from "../../components/onboarding/ClassicStep";
import { useOnboarding } from "../../context/OnboardingContext";
import { canUseStore } from "../../lib/purchases";
import { classicTheme, createThemedStyles } from "../../theme";

export default function PaywallReminder() {
  const styles = useStyles();
  const { data, updateChoices } = useOnboarding();
  const items = [
    ["Angebot wählen", "Auf der nächsten Seite findest du die verfügbaren Laufzeiten und den Gesamtpreis. Eine kostenlose Probezeit erscheint dort, wenn der App Store sie für dich anbietet."],
    ["Im App Store bestätigen", "Das Bestätigungsfenster zeigt, wann die erste Zahlung fällig wird."],
    ["Mitgliedschaft verwalten", "Dein Abo verlängert sich automatisch. Unter „Profil → Abo verwalten“ kannst du die nächste Verlängerung kündigen."],
  ];
  return <ClassicStep step={23} title="So funktioniert das Abo"
    onNext={() => router.push("/(onboarding)/paywall-plans")} nextLabel="Tarife ansehen">
    <View style={styles.list}>{items.map(([title, detail], i) => <View key={title} style={styles.row}>
      <View style={styles.track}><View style={styles.dot} />{i < items.length - 1 && <View style={styles.line} />}</View>
      <View style={styles.copy}><Text style={styles.title}>{title}</Text><Text style={styles.detail}>{detail}</Text></View>
    </View>)}</View>
    {canUseStore() && <Choice multiple label="Vor dem Probeende erinnern"
      detail="Bei einer bestätigten Probezeit erinnert dich dein iPhone einen Tag vor dem Ende. Dafür braucht die App deine Mitteilungserlaubnis."
      selected={data.trialReminderRequested} onPress={() => updateChoices({ trialReminderRequested: !data.trialReminderRequested })} />}
  </ClassicStep>;
}
const useStyles = createThemedStyles(c => StyleSheet.create({
  list: { marginVertical: 8 }, row: { flexDirection: "row", gap: 15 }, track: { alignItems: "center", width: 14 },
  dot: { height: 12, width: 12, borderRadius: 6, backgroundColor: c.accent, marginTop: 5 },
  line: { width: 1, backgroundColor: c.border, flex: 1, marginTop: 4 },
  copy: { flex: 1, paddingBottom: 20 }, title: { color: c.primaryDark, fontFamily: classicTheme.serif, fontSize: 22 },
  detail: { color: c.textMuted, fontSize: 15, lineHeight: 22, marginTop: 4 },
}));
