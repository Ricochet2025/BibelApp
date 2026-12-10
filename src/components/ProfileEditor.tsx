import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppearanceChoices } from "./AppearanceChoices";
import { EditionChoices, CalendarChoices, FaithExperienceChoice, GoalChoices, MultiChoices, ScriptureChoices, SourceChoices, SyncChoice, TextSizeChoices, TraditionChoices, TraditionSyncChoice } from "./onboarding/ProfileFields";
import { choiceOptions } from "../data/onboardingOptions";
import { useProfile, updateOnboardingProfile, type OnboardingProfile } from "../lib/storage";
import { classicTheme, createThemedStyles, spacing, useAppearancePreview, useClassicScheme, useColors } from "../theme";

export const personalFieldLabels = {
  faithExperience: "Mein Glaube", contentTypes: "Bevorzugte Inhalte", interests: "Meine Themen",
  strugglingWith: "Was mich belastet", gratefulFor: "Wofür ich dankbar bin", habitHelper: "Was mir im Alltag hilft",
};
export type PersonalField = keyof typeof personalFieldLabels;

export function isPersonalField(field: string): field is PersonalField {
  return Object.prototype.hasOwnProperty.call(personalFieldLabels, field);
}

export const fieldLabels = {
  translation: "Bibelausgabe", appearance: "Erscheinungsbild",
  textSize: "Schriftgröße", calendar: "Kalender für den Tagesvers", name: "Name", goals: "Was mich hierherführt", traditions: "Glaubenstraditionen",
  ...personalFieldLabels, scriptureInterests: "Bücher und Schriften", source: "Wie ich die App gefunden habe", sync: "Datenschutz und Profilabgleich",
};
export type Field = keyof typeof fieldLabels;

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/(tabs)/profil");
}

export default function ProfileEditor({ field }: { field: Field }) {
  const formStyles = useFormStyles();
  const profile = useProfile();
  if (!profile) return <SafeAreaView style={formStyles.page}><Pressable onPress={goBack} style={formStyles.back}><Text style={formStyles.link}>‹ Zurück</Text></Pressable></SafeAreaView>;
  return <Form key={field} field={field} initial={profile} />;
}

function Form({ field, initial }: { field: Field; initial: OnboardingProfile }) {
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const formStyles = useFormStyles();
  const colors = useColors();
  const scheme = useClassicScheme();
  useAppearancePreview(field === "appearance" ? values.appearance : undefined);
  function change<K extends keyof OnboardingProfile>(key: K, value: OnboardingProfile[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }
  async function save() {
    if (busy) return;
    setBusy(true);
    try {
      const patch = field === "sync" ? { profileSyncEnabled: values.profileSyncEnabled,
        traditionsSyncEnabled: values.profileSyncEnabled && values.traditionsSyncEnabled } : { [field]: values[field] };
      await updateOnboardingProfile(patch);
      goBack();
    } catch { setBusy(false); setError("Die Einstellung konnte nicht gespeichert werden. Bitte versuche es erneut."); }
  }
  return <SafeAreaView style={formStyles.page}>
    <Pressable accessibilityRole="button" onPress={goBack} style={formStyles.back}><Text style={formStyles.link}>‹ Zurück</Text></Pressable>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={formStyles.content}>
      <Text accessibilityRole="header" style={formStyles.title}>{fieldLabels[field]}</Text>
      {field === "appearance" && <AppearanceChoices value={values.appearance} onChange={(v) => change("appearance", v)} />}
      {field === "textSize" && <TextSizeChoices value={values.textSize} onChange={(v) => change("textSize", v)} />}
      {field === "translation" && <EditionChoices value={values.translation} onChange={(v) => change("translation", v)} />}
      {field === "calendar" && <CalendarChoices value={values.calendar} onChange={(v) => change("calendar", v)} />}
      {field === "name" && <><Text style={formStyles.description}>So können wir dich persönlich ansprechen.</Text>
        <TextInput autoCapitalize="words" textContentType="givenName" placeholder="Dein Name" accessibilityLabel="Dein Name" maxLength={120}
          keyboardAppearance={scheme} placeholderTextColor={colors.textMuted} style={formStyles.input}
          value={values.name} onChangeText={(v) => change("name", v)} /></>}
      {field === "goals" && <GoalChoices values={values.goals} onChange={(v) => change("goals", v)} />}
      {isPersonalField(field) && <>
        <Text style={formStyles.description}>Deine Antworten bleiben auf diesem Gerät. Tippe auf eine gewählte Antwort, um sie zu entfernen.</Text>
        {field === "faithExperience"
          ? <FaithExperienceChoice value={values.faithExperience} onChange={(v) => change("faithExperience", v)} />
          : <MultiChoices options={choiceOptions[field]} values={values[field]} onChange={(v) => change(field, v)} />}
      </>}
      {field === "traditions" && <TraditionChoices values={values.traditions} onChange={(v) => change("traditions", v)} />}
      {field === "scriptureInterests" && <ScriptureChoices values={values.scriptureInterests} onChange={(v) => change("scriptureInterests", v)} />}
      {field === "source" && <SourceChoices value={values.source} onChange={(v) => change("source", v)} />}
      {field === "sync" && <><SyncChoice value={values.profileSyncEnabled} onChange={(v) => setValues((p) => ({
        ...p, profileSyncEnabled: v, traditionsSyncEnabled: v && p.traditionsSyncEnabled }))} />
        {values.profileSyncEnabled && <TraditionSyncChoice value={values.traditionsSyncEnabled} onChange={(v) => change("traditionsSyncEnabled", v)} />}
        <Text style={formStyles.description}>Wenn du den Profilabgleich ausschaltest und speicherst, wird dein Serverprofil bei der nächsten Verbindung gelöscht. Deine Einstellungen bleiben auf diesem Gerät.</Text></>}
      {!!error && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
    </ScrollView>
    <View style={formStyles.footer}><Pressable accessibilityRole="button" disabled={busy} onPress={save} style={formStyles.primary}>
      <Text style={formStyles.primaryText}>{busy ? "Wird gespeichert …" : "Speichern"}</Text></Pressable></View>
  </SafeAreaView>;
}
export const useFormStyles = createThemedStyles((colors) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  back: { alignSelf: "flex-start", minHeight: 44, justifyContent: "center", paddingHorizontal: spacing.lg },
  link: { fontSize: 16, fontWeight: "600", color: colors.primary },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  title: { fontSize: 32, color: colors.primary, fontFamily: classicTheme.serif, marginBottom: spacing.md },
  description: { color: colors.textMuted, fontSize: 16, lineHeight: 23, marginVertical: spacing.sm },
  input: { borderWidth: 1, borderColor: colors.border, padding: 12, borderRadius: 10, fontSize: 17, color: colors.text, backgroundColor: colors.surface },
  error: { color: colors.danger, paddingVertical: spacing.sm },
  footer: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  primary: { borderRadius: 12, backgroundColor: colors.primary, minHeight: 48, paddingHorizontal: spacing.md, justifyContent: "center", alignItems: "center" },
  primaryText: { color: colors.light, fontSize: 16, fontWeight: "700" },
}));
