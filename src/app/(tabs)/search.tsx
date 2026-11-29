import React, { useMemo, useState } from "react";
import { View, Text, TextInput, FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme";
import { sampleBible } from "../../data/sampleBible";

type Result = {
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
};

export default function SearchScreen() {
  const [query, setQuery] = useState("");

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const found: Result[] = [];
    for (const book of sampleBible) {
      for (const chapter of book.chapters) {
        for (const verse of chapter.verses) {
          if (verse.text.toLowerCase().includes(q)) {
            found.push({
              bookName: book.name,
              chapter: chapter.chapter,
              verse: verse.verse,
              text: verse.text,
            });
          }
        }
      }
    }
    return found;
  }, [query]);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Bibel durchsuchen</Text>
      <TextInput
        style={styles.input}
        placeholder="Schlagwort eingeben…"
        placeholderTextColor={colors.textMuted}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />
      <FlatList
        data={results}
        keyExtractor={(item, index) => `${item.bookName}-${item.chapter}-${item.verse}-${index}`}
        contentContainerStyle={styles.resultList}
        ListEmptyComponent={
          query.trim() ? (
            <Text style={styles.emptyText}>Keine Treffer für "{query}".</Text>
          ) : (
            <Text style={styles.emptyText}>
              Hinweis: Diese MVP-Version durchsucht nur einen kleinen Beispieltext.
              In Phase 2 wird die komplette Bibel durchsuchbar sein.
            </Text>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.resultItem}>
            <Text style={styles.resultRef}>
              {item.bookName} {item.chapter},{item.verse}
            </Text>
            <Text style={styles.resultText}>{item.text}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { fontSize: 24, fontWeight: "700", color: colors.text, marginBottom: spacing.md },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
  },
  resultList: { paddingBottom: spacing.xl },
  resultItem: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultRef: { fontSize: 13, fontWeight: "700", color: colors.accent, marginBottom: 2 },
  resultText: { fontSize: 15, lineHeight: 21, color: colors.text },
  emptyText: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginTop: spacing.md },
});
