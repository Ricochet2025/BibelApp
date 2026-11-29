import React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme";
import { useLibrary } from "../../context/LibraryContext";
import { sampleBible } from "../../data/sampleBible";

function resolveBookName(bookId: string) {
  return sampleBible.find((b) => b.id === bookId)?.name ?? bookId;
}

export default function BookmarksScreen() {
  const { bookmarks } = useLibrary();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Lesezeichen</Text>
      <FlatList
        data={bookmarks}
        keyExtractor={(item, index) => `${item.bookId}-${item.chapter}-${item.verse}-${index}`}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Noch keine Lesezeichen gesetzt. Tippe beim Lesen auf 🔖, um einen Vers zu merken.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemRef}>
              {resolveBookName(item.bookId)} {item.chapter},{item.verse}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { fontSize: 24, fontWeight: "700", color: colors.text, marginBottom: spacing.md },
  list: { paddingBottom: spacing.xl },
  item: {
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemRef: { fontSize: 15, fontWeight: "600", color: colors.text },
  emptyText: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginTop: spacing.md },
});
