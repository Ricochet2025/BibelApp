import { apiUrl } from "../../lib/api";
import { useProfile } from "../../lib/storage";
import { traditionOptions } from "../../data/profileOptions";
import { Choice } from "../../components/onboarding/ClassicStep";
import { PassageNames } from "../../components/ScriptureNames";
import { router } from "expo-router";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { formatReference, getVerse } from "../../data/bible";
import { classicTheme, createThemedStyles, readingFontSize, spacing, useColors, useClassicScheme } from "../../theme";
import type { VerseRef } from "../../types/bible";

type Turn = { role: "user" | "assistant"; text: string; citations?: VerseRef[] };

function checkedAnswer(value: unknown): Turn {
  if (!value || typeof value !== "object" || !("answer" in value) || typeof value.answer !== "string"
    || !value.answer.trim() || !("citations" in value) || !Array.isArray(value.citations)) {
    throw new Error("Die Antwort war unvollständig.");
  }
  const citations = value.citations.map((item) => {
    if (!item || typeof item.bookId !== "string" || !Number.isInteger(item.chapter) || !Number.isInteger(item.verse)
      || item.translation !== "Lutherbibel 1912" || getVerse(item)?.text !== item.text || typeof item.text !== "string") {
      throw new Error("Die Fundstelle stimmt nicht mit der lokalen Ausgabe überein.");
    }
    return { bookId: item.bookId, chapter: item.chapter, verse: item.verse };
  });
  return { role: "assistant", text: value.answer, citations };
}

export default function Chat() {
  const styles = useStyles();
  const colors = useColors();
  const scheme = useClassicScheme();
  const profile = useProfile();
  const verseSize = readingFontSize(profile?.textSize);
  const [usePerspectives, setUsePerspectives] = useState(false);
  const [perspectives, setPerspectives] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => () => { request.current?.abort(); request.current = null; }, []);
  function clear() {
    request.current?.abort(); request.current = null;
    setTurns([]); setConsent(false); setUsePerspectives(false); setPerspectives([]); setDraft(""); setPending(false); setError("");
  }
  async function send() {
    const question = draft.trim();
    if (!question || !consent || request.current) return;
    const url = apiUrl("/chat");
    if (!url) { setError("Für diesen Build ist noch kein Bibelserver eingerichtet."); return; }
    const controller = new AbortController();
    request.current = controller;
    setPending(true); setError("");
    const timeout = setTimeout(() => controller.abort(), 65000);
    try {
      const result = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
        body: JSON.stringify({ question, consent: true,
          ...(usePerspectives && perspectives.length ? { perspectiveConsent: true, perspectives } : {}),
          history: turns.slice(-6).map(({ role, text }) => ({ role, text: text.slice(0, 1600) })) }),
      });
      const value = await result.json().catch(() => null);
      if (!result.ok) throw new Error(typeof value?.detail === "string" ? value.detail : "Der Bibelserver konnte die Frage nicht beantworten.");
      const answer = checkedAnswer(value);
      if (request.current !== controller) return;
      setTurns((prior) => [...prior, { role: "user", text: question }, answer]); setDraft("");
    } catch (e) {
      if (request.current !== controller) return;
      setError(controller.signal.aborted ? "Die Antwort hat zu lange gedauert. Du kannst es erneut versuchen."
        : e instanceof Error && !(e instanceof TypeError) ? e.message
        : "Der Bibelserver ist nicht erreichbar. Prüfe die Verbindung zum Mac und versuche es erneut.");
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) { request.current = null; setPending(false); }
    }
  }
  return <SafeAreaView edges={["top", "left", "right"]} style={styles.page}>
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.heading}>Begleitung</Text>
        {consent && <Pressable accessibilityRole="button" onPress={clear} style={styles.smallButton}><Text style={styles.link}>Beenden</Text></Pressable>}
      </View>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.messages}
        onContentSizeChange={() => { if (turns.length) scroll.current?.scrollToEnd({ animated: false }); }}>
        {!consent ? <View style={styles.card}>
          <Text style={styles.title}>Eine Frage zur Bibel</Text>
          <Text style={styles.body}>Deine Frage und die letzten Nachrichten dieses Gesprächs werden über unseren Bibelserver an OpenAI gesendet. Die Fundstellen kannst du in der Lutherbibel 1912 nachlesen.</Text>
          <Text style={styles.body}>Die App hält das Gespräch für diese Sitzung im Speicher. Unser Server speichert keine Gesprächsinhalte. OpenAI kann Inhalte zur Missbrauchskontrolle vorübergehend aufbewahren.</Text>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL("https://developers.openai.com/api/docs/guides/your-data")} style={styles.smallButton}>
            <Text style={styles.link}>Datenverarbeitung bei OpenAI ↗</Text></Pressable>
          <Choice label="Religiöse Sichtweisen einbeziehen" multiple selected={usePerspectives}
            detail="Die ausgewählten Sichtweisen werden für dieses Gespräch mit deinen Fragen an OpenAI übermittelt."
            onPress={() => { setPerspectives(usePerspectives ? [] : [...(profile?.traditions ?? [])]); setUsePerspectives(!usePerspectives); }} />
          {usePerspectives && traditionOptions.map(({ value, label }) => <Choice key={value} label={label} multiple
            selected={perspectives.includes(value)} onPress={() => setPerspectives((current) =>
              current.includes(value) ? current.filter((id) => id !== value) : [...current, value])} />)}
          <Pressable accessibilityRole="button" style={styles.primary} onPress={() => setConsent(true)}>
            <Text style={styles.primaryText}>Zustimmen und Gespräch öffnen</Text></Pressable>
        </View> : null}
        {consent && !turns.length && <Text style={styles.prompt}>Welche Bibelstelle möchtest du besser verstehen?</Text>}
        {turns.map((turn, i) => <View key={i} style={[styles.turn, turn.role === "user" && styles.question]}>
          <Text style={styles.label}>{turn.role === "user" ? "Du" : "Bibelbegleitung · KI"}</Text>
          <Text selectable style={styles.body}>{turn.text}</Text>
          {turn.citations?.map((ref) => {
            const openVerse = () => router.push({ pathname: "/reader", params: ref });
            return <View key={formatReference(ref)} style={styles.citation}>
              <Text accessibilityRole="link" onPress={openVerse} style={styles.link}>{formatReference(ref)} ›</Text>
              <Text onPress={openVerse} style={[styles.quote, { fontSize: verseSize, lineHeight: Math.round(verseSize * 1.5) }]}>
                <PassageNames reference={ref} />
              </Text>
            </View>;
          })}
        </View>)}
        {pending && <View accessibilityLiveRegion="polite" style={styles.wait}><ActivityIndicator color={colors.primary} /><Text style={styles.label}>Antwort wird vorbereitet …</Text></View>}
        {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      </ScrollView>
      {consent && <View style={styles.composer}>
        <TextInput keyboardAppearance={scheme} multiline editable={!pending} value={draft} onChangeText={setDraft} maxLength={1200} accessibilityLabel="Deine Bibelfrage"
          placeholder="Deine Bibelfrage …" placeholderTextColor={colors.textMuted} style={styles.input} />
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: pending || !draft.trim() }} disabled={pending || !draft.trim()}
          style={[styles.primary, (pending || !draft.trim()) && styles.disabled]} onPress={send}><Text style={styles.primaryText}>Senden</Text></Pressable>
      </View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  heading: { color: colors.primary, fontFamily: classicTheme.serif, fontSize: 34 },
  messages: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl }, card: { backgroundColor: colors.paper, padding: spacing.lg, borderRadius: 16, gap: spacing.md },
  title: { color: colors.text, fontSize: 25, fontFamily: classicTheme.serif }, body: { color: colors.text, fontSize: 16, lineHeight: 24 },
  prompt: { color: colors.textMuted, fontFamily: classicTheme.serif, fontSize: 21, lineHeight: 30, padding: spacing.sm },
  link: { fontWeight: "600", color: colors.primary }, smallButton: { minHeight: 44, justifyContent: "center" },
  primary: { alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: colors.primary, minHeight: 44, paddingHorizontal: spacing.md },
  primaryText: { color: colors.light, fontWeight: "700" }, disabled: { opacity: 0.53 },
  turn: { backgroundColor: colors.surface, borderRadius: 14, padding: spacing.md, gap: spacing.sm }, question: { backgroundColor: colors.sage, marginLeft: spacing.xl },
  label: { fontSize: 13, fontWeight: "600", color: colors.textMuted }, citation: { padding: spacing.md, borderLeftWidth: 3, borderColor: colors.accent, backgroundColor: colors.paper, gap: spacing.xs },
  quote: { fontFamily: classicTheme.serif, color: colors.text, fontSize: 17, lineHeight: 24 },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: spacing.sm, padding: spacing.md, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, minHeight: 44, maxHeight: 120, padding: spacing.sm, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: 10, fontSize: 16, color: colors.text },
  error: { color: colors.danger, padding: spacing.sm }, wait: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
}));
