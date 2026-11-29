import React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme";
import { useLibrary } from "../../context/LibraryContext";
import { sampleBible } from "../../data/sampleBible";

function resolveBookName(bookId: string) {
  return sampleBible.find((b) => b.id === bookId)?.name ?? bookId;
}

export default function FavoritesScreen() {
  const { favorites } = useLibrary();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Favoriten</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item, index) => `${item.bookId}-${item.chapter}-${item.verse}-${index}`}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Noch keine Favoriten. Tippe beim Lesen auf ♡, um einen Vers zu liken.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemRef}>
              {resolveBookName(item.bookId)} {item.chapter},{item.verse}
            </Text>
            <Text style={styles.itemText}>{item.text}</Text>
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
  itemRef: { fontSize: 13, fontWeight: "700", color: colors.accent, marginBottom: 2 },
  itemText: { fontSize: 15, lineHeight: 21, color: colors.text },
  emptyText: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginTop: spacing.md },
});
