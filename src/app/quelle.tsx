import { router } from "expo-router";
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { augustine } from "../data/augustine";
import { useProfile } from "../lib/storage";
import { classicTheme, createThemedStyles, readingFontSize, spacing, useColors } from "../theme";

export default function QuoteSource() {
  const styles = useStyles();
  const colors = useColors();
  const size = readingFontSize(useProfile()?.textSize);
  return <SafeAreaView style={styles.page}>
    <Pressable onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")} accessibilityRole="button" style={styles.button}>
      <Text style={styles.link}>‹ Zurück</Text>
    </Pressable>
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.author}>{augustine.author}</Text>
      <Text accessibilityRole="header" style={styles.heading}>{augustine.work}</Text>
      <Text style={styles.edition}>{augustine.edition}</Text>
      <Text selectable style={{ fontFamily: classicTheme.serif, color: colors.text, fontSize: size, lineHeight: Math.ceil(size * 1.5) }}>{augustine.text}</Text>
      <Pressable accessibilityRole="link" style={styles.button} onPress={() =>
        Linking.openURL(augustine.url).catch(() => Alert.alert("Die Online-Ausgabe konnte nicht geöffnet werden."))}>
        <Text style={styles.link}>Ausgabe der Bibliothek der Kirchenväter ↗</Text>
      </Pressable>
    </ScrollView>
  </SafeAreaView>;
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  button: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }, link: { fontSize: 16, color: colors.primary, fontWeight: "600" },
  content: { paddingVertical: spacing.lg, gap: spacing.sm }, heading: { color: colors.primary, fontFamily: classicTheme.serif, fontSize: 32 },
  author: { color: colors.accent, fontSize: 16 }, edition: { color: colors.textMuted, fontSize: 14, marginBottom: spacing.md },
}));
