import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { goBack, useFormStyles } from "../components/ProfileEditor";
import { submitFeedback, type FeedbackInput } from "../lib/api";
import { createThemedStyles, spacing, useClassicScheme } from "../theme";

const categories = { improvement: "Verbesserung", book: "Buchwunsch", bug: "Fehler" };
type Category = keyof typeof categories;
export default function Feedback() {
  const styles = useStyles();
  const formStyles = useFormStyles();
  const scheme = useClassicScheme();
  const params = useLocalSearchParams<{ category?: string; book?: string; language?: string }>();
  const [category, select] = useState<Category>(params.category === "book" ? "book" : "improvement");
  const [book, setBook] = useState(params.book ?? "");
  const [language, setLanguage] = useState(params.language ?? "Deutsch");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const ready = !!text.trim() || (category === "book" && !!book.trim());
  async function send() {
    if (submitting.current || !ready) return;
    submitting.current = true;
    setBusy(true); setError("");
    try {
      const input: FeedbackInput = { category, text: text.trim() || ("Buchwunsch: " + book.trim()), book, language };
      await submitFeedback(input); setSent(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Das Senden ist fehlgeschlagen."); }
    finally { submitting.current = false; setBusy(false); }
  }
  return <SafeAreaView style={formStyles.page}>
    <Pressable accessibilityRole="button" onPress={goBack} style={formStyles.back}><Text style={formStyles.link}>‹ Zurück</Text></Pressable>
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={formStyles.content} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={formStyles.title}>{sent ? "Danke für dein Feedback" : "Feedback senden"}</Text>
        {sent ? <><Text accessibilityLiveRegion="polite" style={formStyles.description}>Deine Nachricht ist bei uns eingegangen.</Text>
          <Pressable onPress={goBack} style={formStyles.primary}><Text style={formStyles.primaryText}>Fertig</Text></Pressable></>
        : <><View style={styles.categories}>{(Object.keys(categories) as Category[]).map((id) =>
          <Pressable accessibilityRole="radio" aria-checked={id === category} key={id}
            onPress={() => { select(id); setError(""); }} style={[styles.chip, id === category && styles.selected]}>
            <Text style={formStyles.link}>{categories[id]}</Text></Pressable>)}</View>
          {category === "book" && <><Text style={styles.label}>Buch oder Ausgabe</Text>
            <TextInput keyboardAppearance={scheme} value={book} onChangeText={setBook} editable={!busy} maxLength={120} style={formStyles.input} accessibilityLabel="Buch oder Ausgabe" />
            <Text style={styles.label}>Sprache</Text><TextInput keyboardAppearance={scheme} value={language} onChangeText={setLanguage} editable={!busy}
              maxLength={120} style={formStyles.input} accessibilityLabel="Gewünschte Sprache" /></>}
          <Text style={styles.label}>{category === "book" ? "Anmerkung" : "Deine Nachricht"}</Text>
          <TextInput keyboardAppearance={scheme} value={text} onChangeText={setText} editable={!busy} maxLength={2000}
            multiline style={[formStyles.input, styles.message]} accessibilityLabel="Deine Nachricht" />
          {!!error && <Text accessibilityRole="alert" style={formStyles.error}>{error}</Text>}
          <Pressable accessibilityRole="button" disabled={busy || !ready} onPress={send}
            style={[formStyles.primary, styles.send, (busy || !ready) && styles.disabled]}><Text style={formStyles.primaryText}>{busy ? "Wird gesendet …" : "Feedback senden"}</Text></Pressable>
        </>}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
const useStyles = createThemedStyles((colors) => StyleSheet.create({
  fill: { flex: 1 }, categories: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 10, minHeight: 44, justifyContent: "center" },
  selected: { backgroundColor: colors.sage, borderColor: colors.primary }, label: { color: colors.text, fontSize: 16, marginTop: spacing.md, marginBottom: 6 },
  message: { minHeight: 120, textAlignVertical: "top" }, send: { marginTop: spacing.lg }, disabled: { opacity: 0.55 },
}));
