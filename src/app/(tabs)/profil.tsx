import { editions, preferredEdition } from "../../data/editionNames";
import { useState } from "react";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SubscriptionSettings } from "../../components/SubscriptionSettings";
import { fieldLabels, isPersonalField, personalFieldLabels, type Field, type PersonalField } from "../../components/ProfileEditor";
import { allGoalOptions } from "../../components/onboarding/ProfileFields";
import { choiceOptions } from "../../data/onboardingOptions";
import { appearanceOptions } from "../../components/AppearanceChoices";
import { calendarOptions, defaultCalendar } from "../../data/calendarOptions";
import { scriptureBooks, scriptureGroups, sizeOptions, traditionOptions, type ProfileOption } from "../../data/profileOptions";
import { retryProfileSync, useProfile, useProfileSyncStatus } from "../../lib/storage";
import { classicTheme, createThemedStyles, spacing } from "../../theme";

function describe(values: string[], options: ProfileOption[]) {
  return options.filter(({ value }) => values.includes(value)).map(({ label }) => label).join(" · ");
}
function Row({ label, summary, open, expanded }: {
  label: string; summary?: string; open: () => void; expanded?: boolean;
}) {
  const styles = useStyles();
  return <Pressable accessibilityRole="button" accessibilityState={expanded === undefined ? undefined : { expanded }} onPress={open} style={styles.row}>
    <View style={styles.label}><Text style={styles.name}>{label}</Text>{!!summary && <Text numberOfLines={2} style={styles.summary}>{summary}</Text>}</View>
    <Text accessible={false} style={styles.arrow}>{expanded ? "⌄" : "›"}</Text></Pressable>;
}
const statusText = { local: "Auf diesem Gerät", pending: "Abgleich ausstehend", synced: "Mit dem App-Server abgeglichen", error: "Verbindung zum App-Server ausstehend" };

export default function ProfileScreen() {
  const styles = useStyles();
  const profile = useProfile();
  const [personalOpen, setPersonalOpen] = useState(false);
  const status = useProfileSyncStatus();
  const summaries: Partial<Record<Field, string | undefined>> = {
    appearance: appearanceOptions.find((option) => option.value === (profile?.appearance ?? "system"))?.label,
    calendar: calendarOptions.find((entry) => entry.value === (profile?.calendar ?? defaultCalendar))?.label,
    textSize: sizeOptions.find((entry) => entry.value === profile?.textSize)?.label ?? "Mittel",
    translation: editions[preferredEdition(profile?.translation)].title, name: profile?.name, goals: describe(profile?.goals ?? [], allGoalOptions),
    traditions: describe(profile?.traditions ?? [], traditionOptions),
    scriptureInterests: describe(profile?.scriptureInterests ?? [], [...scriptureGroups, ...scriptureBooks]),
    source: profile?.source, sync: statusText[status],
  };
  function openField(field: Field) {
    if (field === "textSize") router.push("/schriftgroesse");
    else router.push({ pathname: "/einstellung", params: { feld: field } });
  }
  function personalSummary(field: PersonalField) {
    if (!profile) return undefined;
    if (field === "faithExperience") return choiceOptions.faithExperience.find(option => option.value === profile[field])?.label;
    return describe(profile[field], choiceOptions[field]);
  }
  return <SafeAreaView edges={["top", "left", "right"]} style={styles.page}>
    <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.heading}>Profil</Text>
      <Text style={styles.subheading}>Einstellungen</Text>
      {(Object.keys(fieldLabels) as Field[]).filter(field => !isPersonalField(field)).map((field) =>
        <Row key={field} label={fieldLabels[field]} summary={summaries[field]} open={() => openField(field)} />)}
      <Row label="Meine persönlichen Antworten" expanded={personalOpen} open={() => setPersonalOpen(!personalOpen)} />
      {personalOpen && <View style={styles.personalGroup}>
        {(Object.keys(personalFieldLabels) as PersonalField[]).map(field =>
          <Row key={field} label={personalFieldLabels[field]} summary={personalSummary(field)} open={() => openField(field)} />)}
      </View>}
      <Row label="Journal und Chronik" summary="Einträge ansehen und Aufzeichnung anpassen" open={()=>router.push("/mein-weg")}/>
      <Row label="Erinnerungen" summary="Tagesvers, Andacht und Lektion" open={()=>router.push({pathname:"/mein-weg",params:{bereich:"reminders"}})}/>
      <Row label="Chat & Sprache" summary={profile?.chatConsent ? "KI-Gespräche freigegeben" : "KI-Gespräche ausgeschaltet"}
        open={() => router.push("/chatfreigabe")} />
      {status === "error" && <Row label="Abgleich erneut versuchen" open={() => { void retryProfileSync(); }} />}
      <Text style={styles.subheading}>Mitgliedschaft</Text>
      <SubscriptionSettings />
      <Row label="Lichtpunkte" summary="Guthaben und zusätzliche Pakete für den interaktiven Chat" open={() => router.push("/lichtpunkte")} />
      <Row label="Kinderbilder" summary="Entwurfsgalerie und Stilvergleich" open={() => router.push("/bilderbuch")} />
      <Text style={styles.subheading}>Feedback</Text>
      <Row label="Feedback senden" summary="Verbesserung vorschlagen, Buch wünschen oder Fehler melden" open={() => router.push("/feedback")} />
    </ScrollView>
  </SafeAreaView>;
}
const useStyles = createThemedStyles((colors) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  heading: { fontFamily: classicTheme.serif, fontSize: 34, color: colors.primary },
  subheading: { fontSize: 17, fontWeight: "600", marginTop: spacing.lg, marginBottom: 5, color: colors.accent },
  row: { flexDirection: "row", alignItems: "center", minHeight: 54, gap: spacing.sm, paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  personalGroup: { marginLeft: spacing.md },
  label: { flex: 1, gap: 2 }, name: { color: colors.text, fontSize: 17 }, summary: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
  arrow: { fontSize: 24, color: colors.primary },
}));
