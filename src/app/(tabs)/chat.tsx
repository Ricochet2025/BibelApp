import { addEntry } from "../../lib/journal";
import { apiUrl } from "../../lib/api";
import { useProfile } from "../../lib/storage";
import { voiceBridge, VoiceCross, toneColors, type Tone, type VoiceEvent } from "../../components/VoiceCross";
import { PassageNames } from "../../components/ScriptureNames";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, AppState, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { editions, preferredEdition, type EditionId } from "../../data/editionNames";
import { checkCitation, type ChatCitation } from "../../lib/chatCitation";
import { EditionCredit } from "../../components/EditionCredit";
import { classicTheme, createThemedStyles, readingFontSize, spacing, useColors, useClassicScheme } from "../../theme";

type Turn = { role: "user" | "assistant"; text: string; recording?: string; citations?: ChatCitation[] };

function checkedAnswer(value: unknown, edition: EditionId): Turn {
  if (!value || typeof value !== "object" || !("answer" in value) || typeof value.answer !== "string"
    || !value.answer.trim() || !("citations" in value) || !Array.isArray(value.citations)) {
    throw new Error("Die Antwort war unvollständig.");
  }
  const citations = value.citations.map(item => checkCitation(item, edition));
  return { role: "assistant", text: value.answer, citations };
}

export default function ChatScreen() {
  const profile = useProfile();
  return <Chat key={JSON.stringify([profile?.chatConsent, profile?.chatPerspectives])} />;
}

function Chat() {
  const styles = useStyles();
  const colors = useColors();
  const scheme = useClassicScheme();
  const profile = useProfile();
  const verseSize = readingFontSize(profile?.textSize);
  const edition = preferredEdition(profile?.translation);
  const consent = profile?.chatConsent === true;
  const perspectives = profile?.chatPerspectives ?? [];
  const [voice, setVoice] = useState<"off" | "starting" | "listening" | "thinking" | "speaking" | "muted">("off");
  const [tone, setTone] = useState<Tone>("calm");
  const [partial, setPartial] = useState("");
  const [reading, setReading] = useState<Turn | null>(null);
  const engaged = useRef(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const stop = useCallback(() => {
    engaged.current = false;
    request.current?.abort(); request.current = null;
    setPending(false); setPartial(""); setVoice("off"); setReading(null);
    void voiceBridge?.stop();
  }, [setPartial, setVoice, setPending, setReading]);
  useFocusEffect(useCallback(() => {
    const sub = AppState.addEventListener("change", state => { if (state === "background") stop(); });
    return () => { sub.remove(); stop(); };
  }, [stop]));

  useEffect(() => () => { void voiceBridge?.clearRecordings(); }, []);

  function clear() {
    stop(); void voiceBridge?.clearRecordings(); setTurns([]); setDraft(""); setError("");
    router.navigate("/(tabs)");
  }
  async function readAloud(turn: Turn) {
    if (!voiceBridge || engaged.current) return;
    setError("");
    if (reading === turn) { setReading(null); await voiceBridge.stop(); return; }
    setReading(turn);
    try { await voiceBridge.readAloud(turn.text, turn.recording ?? null); }
    catch { setReading(null); setError("Die Antwort konnte nicht vorgelesen werden."); }
  }
  async function send(question = draft.trim(), spoken = false) {
    if (!question || !consent || request.current) return;
    if (question.length > 1200) { stop(); setError("Die Nachricht ist zu lang. Bitte fasse dich etwas kürzer."); return; }
    const url = apiUrl("/chat");
    if (!url) { stop(); setError("Für diesen Build ist noch kein Bibelserver eingerichtet."); return; }
    const controller = new AbortController();
    request.current = controller;
    setPending(true); setError("");
    if (spoken) { setVoice("thinking"); setPartial(question); }
    const timeout = setTimeout(() => controller.abort(), spoken ? 75000 : 45000);
    try {
      const result = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
        body: JSON.stringify({ question, consent: true, edition, speak: spoken,
          ...(perspectives.length ? { perspectiveConsent: true, perspectives } : {}),
          history: turns.slice(-6).map(({ role, text }) => ({ role, text: text.slice(0, 1600) })) }),
      });
      const value = await result.json().catch(() => null);
      if (!result.ok) {
        const message = result.status === 429 || result.status >= 500 ? "Die Begleitung ist gerade nicht verfügbar. Versuche es später erneut."
          : typeof value?.detail === "string" ? value.detail : "Die Nachricht konnte nicht gesendet werden.";
        throw new Error(message);
      }
      const answer = checkedAnswer(value, edition);
      if (request.current !== controller) return;
      if (spoken && typeof value.audio === "string" && value.audio) {
        try { answer.recording = await voiceBridge?.keepRecording(value.audio); }
        catch { /* The transcript remains available when a recording is unusable. */ }
        if (request.current !== controller) return;
      }
      void addEntry("chat", String(Date.now()), "Bibelchat genutzt").catch(()=>undefined);
      setTurns((prior) => [...prior, { role: "user", text: question }, answer]); setDraft(""); setPartial("");
      if (spoken && engaged.current) {
        if (!answer.recording) throw new Error("Die KI-Stimme ist gerade nicht verfügbar. Du kannst die Antwort hier lesen.");
        setTone(Object.hasOwn(toneColors, value.tone) ? value.tone : "calm");
        await voiceBridge?.play(answer.recording);
      }
    } catch (e) {
      if (request.current !== controller) return;
      const timedOut = controller.signal.aborted;
      if (spoken) stop();
      setError(timedOut ? "Die Antwort hat zu lange gedauert. Du kannst es erneut versuchen."
        : e instanceof Error && !(e instanceof TypeError) ? e.message
        : "Der Bibelserver ist nicht erreichbar. Prüfe die Verbindung zum Mac und versuche es erneut.");
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) { request.current = null; setPending(false); }
    }
  }
  async function startVoice() {
    if (!voiceBridge || !consent || engaged.current || request.current) return;
    engaged.current = true; setReading(null); setVoice("starting"); setError(""); setTone("calm");
    try { await voiceBridge.start(); }
    catch (e) { if (engaged.current) { stop(); setError(e instanceof Error ? e.message : "Das Mikrofon konnte nicht starten."); } }
  }
  const receive = useRef<(e: VoiceEvent) => void>(() => {});
  useEffect(() => {
    receive.current = e => {
      if (!engaged.current) {
        if (e.reading === false) { setReading(null); if (e.error) setError(e.error); }
        return;
      }
      if (e.error) { stop(); setError(e.error); }
      else if (e.utterance) void send(e.utterance, true);
      else if (e.state) { setVoice(e.state); setPartial(""); }
      else if (e.partial) setPartial(e.partial);
    };
  });
  useEffect(() => {
    const sub = voiceBridge?.addListener("voice", e => { if (e.level === undefined) receive.current(e); });
    return () => sub?.remove();
  }, []);
  const voiceLabel = { off: "", starting: "Mikrofon wird vorbereitet", listening: "Ich höre zu", thinking: "Antwort wird vorbereitet",
    speaking: "KI-Stimme spricht", muted: "Mikrofon aus" }[voice];
  return <SafeAreaView edges={["top", "left", "right"]} style={styles.page}>
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[styles.heading, { flex: 1, fontSize: 29 }]}>Was möchtest du besprechen?</Text>
        {consent && <Pressable accessibilityRole="button" onPress={clear} style={styles.smallButton}><Text style={styles.link}>Beenden</Text></Pressable>}
      </View>
      <ScrollView ref={scroll} style={voice !== "off" ? { flexGrow: 0, maxHeight: "30%" } : undefined} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.messages}
        onContentSizeChange={() => { if (turns.length) scroll.current?.scrollToEnd({ animated: false }); }}>
        {!consent && <Pressable accessibilityRole="button" onPress={() => router.push("/chatfreigabe")} style={styles.card}>
          <Text style={styles.title}>Chat &amp; Sprache freigeben</Text>
          <Text style={styles.link}>Einstellungen öffnen ›</Text>
        </Pressable>}
        {turns.map((turn, i) => <View key={i} style={[styles.turn, turn.role === "user" && styles.question]}>
          <Text style={styles.label}>{turn.role === "user" ? "Du" : "Bibelbegleitung · KI"}</Text>
          <Text selectable style={styles.body}>{turn.text}</Text>
          {turn.citations?.map((ref) => {
            const openVerse = () => ref.edition === "luther"
              ? router.push({ pathname: "/reader", params: {bookId:ref.bookId,chapter:ref.chapter,verse:ref.verse} })
              : router.push({ pathname: "/ausgabe", params: {edition:ref.edition,book:ref.bookId,section:ref.section,offset:ref.offset} });
            return <View key={ref.edition + "/" + ref.label} style={styles.citation}>
              <Text accessibilityRole="link" onPress={openVerse} style={styles.link}>{ref.label} · {editions[ref.edition].title} ›</Text>
              <Text onPress={openVerse} style={[styles.quote, { fontSize: verseSize, lineHeight: Math.round(verseSize * 1.5) }]}>
                {ref.edition==="luther" ? <PassageNames reference={ref} /> : ref.text}
              </Text>
            </View>;
          })}
          {!!turn.citations?.length && <EditionCredit edition={turn.citations[0].edition}/>}
          {voiceBridge && voice === "off" && turn.role === "assistant" && <Pressable accessibilityRole="button"
            accessibilityLabel={reading === turn ? "Vorlesen beenden" : turn.recording ? "KI-Antwort anhören" : "Mit iPhone-Stimme vorlesen"} style={styles.smallButton} onPress={() => void readAloud(turn)}>
            <Text style={styles.link}>{reading === turn ? "Vorlesen beenden" : turn.recording ? "Anhören" : "Mit iPhone-Stimme vorlesen"}</Text>
          </Pressable>}
        </View>)}
        {pending && voice === "off" && <ActivityIndicator accessibilityLabel="Antwort wird vorbereitet" color={colors.primary} />}
        {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      </ScrollView>
      {voice !== "off" && <View style={styles.voicePanel}>
        <View accessible={voice === "thinking"} accessibilityRole={voice === "thinking" ? "progressbar" : undefined}
          accessibilityLabel={voice === "thinking" ? "Antwort wird vorbereitet" : undefined}>
          <VoiceCross tone={tone} speaking={voice === "speaking"} thinking={voice === "thinking"} />
        </View>
        {voice !== "thinking" && <Text accessibilityLiveRegion="polite" style={styles.title}>{voiceLabel}</Text>}
        {voice === "listening" && !!partial && <Text style={styles.body} numberOfLines={3}>{partial}</Text>}
        <View style={styles.composer}>
          {(voice === "listening" || voice === "speaking" || voice === "muted") && <Pressable accessibilityRole="button" style={styles.smallButton}
            onPress={() => {
              if (voice === "listening") { setVoice("muted"); setPartial(""); void voiceBridge?.pause(); }
              else void voiceBridge?.listen();
            }}><Text style={styles.link}>{voice === "listening" ? "Stummschalten" : voice === "speaking" ? "Unterbrechen" : "Mikrofon an"}</Text></Pressable>}
          <Pressable accessibilityRole="button" style={styles.smallButton} onPress={stop}><Text style={styles.link}>Zum Textchat</Text></Pressable>
        </View>
      </View>}
      {consent && voice === "off" && <View style={styles.composer}>
        <TextInput keyboardAppearance={scheme} multiline editable={!pending} value={draft} onChangeText={setDraft} maxLength={1200} accessibilityLabel="Deine Nachricht"
          placeholder="Deine Nachricht …" placeholderTextColor={colors.textMuted} style={styles.input} />
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: pending || !draft.trim() }} disabled={pending || !draft.trim()}
          style={[styles.primary, (pending || !draft.trim()) && styles.disabled]} onPress={() => void send()}><Text style={styles.primaryText}>Senden</Text></Pressable>
        {voiceBridge && <Pressable accessibilityRole="button" accessibilityLabel="Sprachchat starten" disabled={pending}
          accessibilityHint="Öffnet das Sprachgespräch" accessibilityState={{ disabled: pending }} onPress={() => void startVoice()}
          style={({ pressed }) => [styles.voiceButton, (pressed || pending) && styles.disabled]}>
          {[10, 22, 16, 8].map((height) => <View accessible={false} key={height} style={[styles.voiceBar, { height }]} />)}
        </Pressable>}
      </View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  voiceButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 3 },
  voiceBar: { width: 3, borderRadius: 2, backgroundColor: colors.light },
  voicePanel: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: spacing.md },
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
