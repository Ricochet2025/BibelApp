import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Choice } from "../components/onboarding/ClassicStep";
import { traditionOptions } from "../data/profileOptions";
import { updateOnboardingProfile, useProfile } from "../lib/profile";
import { classicTheme, spacing, useColors } from "../theme";
import type { OnboardingProfile } from "../lib/profileData";

export default function ChatSettings() {
  const { einstieg } = useLocalSearchParams<{ einstieg?: string }>();
  const colors = useColors();
  const profile = useProfile();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(change: Partial<OnboardingProfile>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try { await updateOnboardingProfile(change); }
    catch { setError("Die Einstellung konnte nicht gespeichert werden. Bitte erneut versuchen."); }
    finally { setBusy(false); }
  }
  const enabled = profile?.chatConsent === true;
  const selected = profile?.chatPerspectives ?? [];
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}>
      <Text accessibilityRole="header" style={{ fontFamily: classicTheme.serif, fontSize: 32, color: colors.primary }}>Chat &amp; Sprache</Text>
      <Text style={{ color: colors.text, fontSize: 16, lineHeight: 23 }}>Für eine KI-Antwort sendet der Bibelserver deine Nachricht, die bevorzugte Bibelausgabe und die letzten Gesprächsbeiträge an OpenAI. Im Sprachchat wandelt dein iPhone Sprache auf dem Gerät in Text um. OpenAI erzeugt auch die Stimme.</Text>
      <Text style={{ color: colors.textMuted }}>Die Freigabe gilt auf diesem Gerät bis zum Widerruf im Profil. OpenAI kann Inhalte zur Missbrauchskontrolle vorübergehend aufbewahren.</Text>
      <Text accessibilityRole="link" style={{ color: colors.primary }} onPress={() => Linking.openURL("https://developers.openai.com/api/docs/guides/your-data")}>Datenverarbeitung bei OpenAI ↗</Text>
      <Choice label="Übermittlung an OpenAI erlauben" multiple selected={enabled} onPress={() => void save({ chatConsent: !enabled })} />
      {enabled && <>
        <Text style={{ marginTop: spacing.md, color: colors.text, fontWeight: "600" }}>Religiöse Sichtweisen im Chat</Text>
        <Text style={{ color: colors.textMuted }}>Nur ausgewählte Blickwinkel werden an OpenAI mitgesendet. Du kannst alle Felder frei lassen.</Text>
        {traditionOptions.map(({ value, label }) => <Choice key={value} label={label} multiple selected={selected.includes(value)}
          onPress={() => void save({ chatPerspectives: selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value] })} />)}
      </>}
      {!!error && <Text accessibilityRole="alert" style={{ color: colors.danger }}>{error}</Text>}
      <Pressable disabled={busy} accessibilityRole="button" onPress={() => einstieg || !router.canGoBack() ? router.replace("/(tabs)") : router.back()}
        style={{ padding: spacing.md, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center" }}>
        <Text style={{ color: colors.light, fontWeight: "600" }}>{einstieg ? "Zur Bibel-App" : "Fertig"}</Text>
      </Pressable>
    </ScrollView>
  </SafeAreaView>;
}
