import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme";
import { sampleBible } from "../../data/sampleBible";
import VerseRow from "../../components/VerseRow";
import { useLibrary } from "../../context/LibraryContext";

export default function ReadScreen() {
  const [bookId, setBookId] = useState(sampleBible[0].id);
  const { isBookmarked, isFavorite, toggleBookmark, toggleFavorite } = useLibrary();

  const book = sampleBible.find((b) => b.id === bookId)!;
  const chapter = book.chapters[0];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bibel lesen</Text>
      </View>

      <FlatList
        horizontal
        data={sampleBible}
        keyExtractor={(b) => b.id}
        contentContainerStyle={styles.bookList}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.bookPill, item.id === bookId && styles.bookPillActive]}
            onPress={() => setBookId(item.id)}
          >
            <Text
              style={[styles.bookPillText, item.id === bookId && styles.bookPillTextActive]}
            >
              {item.name}
            </Text>
          </Pressable>
        )}
      />

      <ScrollView contentContainerStyle={styles.verseList}>
        <Text style={styles.chapterTitle}>
          {book.name} {chapter.chapter}
        </Text>
        {chapter.verses.map((verse) => {
          const ref = { bookId: book.id, chapter: chapter.chapter, verse: verse.verse };
          return (
            <VerseRow
              key={verse.verse}
              bookName={book.name}
              chapter={chapter.chapter}
              verse={verse}
              isBookmarked={isBookmarked(ref)}
              isFavorite={isFavorite(ref)}
              onToggleBookmark={() => toggleBookmark(ref)}
              onToggleFavorite={() => toggleFavorite(ref, verse.text)}
            />
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  headerTitle: { fontSize: 24, fontWeight: "700", color: colors.text },
  bookList: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm },
  bookPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
  },
  bookPillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  bookPillText: { color: colors.text, fontSize: 14 },
  bookPillTextActive: { color: "#fff", fontWeight: "600" },
  verseList: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  chapterTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
  },
});
