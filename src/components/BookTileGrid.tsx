import { useState, type ReactElement } from "react";
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bookThumbnail } from "../data/classicArtwork";
import type { CatalogBook, EditionId } from "../data/readingEditions";
import { classicTheme, createThemedStyles, spacing } from "../theme";
import { ClassicArtwork } from "./ClassicArtwork";

export const tileGutter = 10;
const sidePadding = spacing.lg - tileGutter / 2;

function BookTile({ book, edition, preferred, columns, minHeight, onPress }: {
  book: CatalogBook; edition: EditionId; preferred: boolean; columns: number; minHeight: number; onPress: () => void;
}) {
  const styles = useStyles();
  const count = book.sections.length;
  const unit = edition === "luther" ? "Kapitel" : count === 1 ? "Abschnitt" : "Abschnitte";
  const detail = count + " " + unit + (preferred ? " · Deine Auswahl" : "");
  return <View style={[styles.tileCell, { width: `${100 / columns}%` }]}>
    <Pressable accessibilityRole="button" accessibilityLabel={book.name + ", " + detail}
      accessibilityHint="Öffnet die Abschnittsauswahl." testID={"book-tile-" + book.id}
      onPress={onPress} style={({ pressed }) => [styles.tile, { minHeight }, pressed && styles.pressed]}>
      <ClassicArtwork artwork={bookThumbnail(book.id)} />
      <View style={styles.caption}>
        <View pointerEvents="none" style={styles.shade} />
        <Text style={styles.bookName}>{book.name}</Text>
        <Text style={styles.bookDetail}>{detail}</Text>
      </View>
    </Pressable>
  </View>;
}

export function BookTileGrid({ edition, books, onSelect, preferredBooks = [], header, empty, hidden, testID }: {
  edition: EditionId;
  books: CatalogBook[];
  onSelect: (book: CatalogBook) => void;
  preferredBooks?: readonly string[];
  header?: ReactElement;
  empty?: ReactElement;
  hidden?: boolean;
  testID?: string;
}) {
  const styles = useStyles();
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [listWidth, setListWidth] = useState(0);
  const columnSpace = (listWidth || width - insets.left - insets.right) - 2 * sidePadding;
  const columns = Math.max(1, Math.min(5, Math.floor(columnSpace / (135 * Math.max(1, fontScale)))));
  const tileHeight = Math.max(124, Math.min(172, Math.round(columnSpace / columns * 0.8)));
  return <FlatList<CatalogBook> key={columns} keyboardShouldPersistTaps="handled" testID={testID}
    onLayout={({ nativeEvent }) => {
      if (nativeEvent.layout.width > 0) setListWidth(nativeEvent.layout.width);
    }}
    style={hidden ? styles.hidden : styles.list} contentContainerStyle={styles.content} data={books}
    numColumns={columns} keyExtractor={(b) => b.id} initialNumToRender={5} windowSize={5}
    ListHeaderComponent={header} ListEmptyComponent={empty}
    renderItem={({ item }) => <BookTile book={item} edition={edition} preferred={preferredBooks.includes(item.id)}
      columns={columns} minHeight={tileHeight} onPress={() => onSelect(item)} />} />;
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  list: { flex: 1 },
  hidden: { display: "none" },
  content: { paddingHorizontal: sidePadding, paddingBottom: spacing.lg },
  tileCell: { paddingHorizontal: tileGutter / 2, paddingBottom: tileGutter },
  tile: { flexGrow: 1, justifyContent: "flex-end", paddingTop: 24, overflow: "hidden", borderRadius: 8, backgroundColor: colors.imageBackground },
  pressed: { opacity: 0.85 },
  shade: { position: "absolute", top: -30, bottom: 0, left: 0, right: 0,
    backgroundImage: "linear-gradient(to bottom, rgba(13,23,17,0) 0px, rgba(13,23,17,0.71) 30px, rgba(13,23,17,0.88) 100%)" },
  caption: { paddingHorizontal: 10, paddingVertical: 9, gap: 2 },
  bookName: { fontFamily: classicTheme.serif, color: colors.imageText, fontSize: 19, fontWeight: "600" },
  bookDetail: { color: colors.imageText, fontSize: 12, fontWeight: "500" },
}));
