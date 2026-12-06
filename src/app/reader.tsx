import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { Alert, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ClassicIcon } from "../components/ClassicIcon";
import { ChapterIllustrations } from "../components/ChapterIllustrations";
import { BookTileGrid } from "../components/BookTileGrid";
import { ScriptureNames } from "../components/ScriptureNames";
import { verseMentions } from "../data/figureMentions";
import { useLibrary } from "../context/LibraryContext";
import { books, formatReference, getBook, getChapter, passageText } from "../data/bible";
import { editionBooks } from "../data/readingEditions";
import { useProfile, saveReadingPosition } from "../lib/storage";
import { classicTheme, createThemedStyles, readingFontSize, spacing, useColors } from "../theme";
import type { PassageRef } from "../types/bible";

function back() {
  if (router.canGoBack()) router.back();
  else router.replace("/(tabs)");
}

function Button({ title, label, onPress }: { title: string; label?: string; onPress: () => void }) {
  const styles = useStyles();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.button}>
    <Text style={styles.buttonText}>{title}</Text>
  </Pressable>;
}

export default function Reader() {
  const styles = useStyles();
  const params = useLocalSearchParams<{ bookId?: string; chapter?: string; verse?: string; endVerse?: string }>();
  const book = getBook(typeof params.bookId === "string" ? params.bookId : "gen");
  const chapterNumber = Number(params.chapter ?? 1);
  const verseNumber = Number(params.verse ?? 1);
  const chapter = useMemo(() => book && getChapter(book.id, chapterNumber), [book, chapterNumber]);
  if (!book || !chapter?.verses[verseNumber - 1]) {
    return <SafeAreaView style={styles.page}><View style={styles.bar}><Button title="Zurück" onPress={back} /></View>
      <Text style={styles.heading}>Diese Bibelstelle ist nicht verfügbar.</Text></SafeAreaView>;
  }
  const end = Number(params.endVerse);
  const endVerse = Number.isInteger(end) && end > verseNumber && end <= chapter.verses.length ? end : undefined;
  return <ChapterReader key={[book.id, chapterNumber, verseNumber, endVerse].join("/")}
    location={{ bookId: book.id, chapter: chapterNumber, verse: verseNumber, endVerse }} />;
}

function ChapterReader({ location }: { location: PassageRef }) {
  const styles = useStyles();
  const colors = useColors();
  const { bookId, chapter: number, verse: anchor } = location;
  const book = getBook(bookId)!;
  const chapter = useMemo(() => getChapter(bookId, number)!, [bookId, number]);
  const [selection, setSelection] = useState(location);
  const textSize = readingFontSize(useProfile()?.textSize);
  const [picker, setPicker] = useState<"books" | "chapters" | null>(null);
  const [pickerBook, setPickerBook] = useState(book);
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef<number[]>([]);
  const dragging = useRef(false);
  const lastSaved = useRef(anchor);
  const savedEnd = useRef(location.endVerse);
  const layoutAnchor = useRef(anchor);
  const library = useLibrary();
  // A new font size changes every following verse's offset. Re-anchor the fresh
  // layout to the last visible or explicitly selected verse.
  useLayoutEffect(() => {
    layoutAnchor.current = lastSaved.current;
    dragging.current = false;
    offsets.current = [];
  }, [textSize]);
  useEffect(() => {
    void saveReadingPosition({ bookId, chapter: number, verse: anchor, endVerse: location.endVerse });
  }, [bookId, number, anchor, location.endVerse]);
  function remember(verse: number) {
    if (lastSaved.current === verse && savedEnd.current === undefined) return;
    lastSaved.current = verse;
    savedEnd.current = undefined;
    void saveReadingPosition({ bookId, chapter: number, verse });
  }
  function openChapter(id: string, value: number) {
    setPicker(null);
    router.setParams({ bookId: id, chapter: String(value), verse: "1", endVerse: undefined });
  }
  const index = books.indexOf(book);
  const prev = number > 1 ? [book.id, number - 1] as const
    : index > 0 ? [books[index - 1].id, books[index - 1].chapterCount] as const : null;
  const next = number < book.chapterCount ? [book.id, number + 1] as const
    : index + 1 < books.length ? [books[index + 1].id, 1] as const : null;
  function anchorScroll() {
    const target = layoutAnchor.current;
    const y = offsets.current[target];
    if (!dragging.current && target > 1 && y !== undefined) list.current?.scrollTo({ y: Math.max(0, y - 10), animated: false });
  }
  function beginScroll() { dragging.current = true; }
  // On the web, wheel, touch and keyboard scrolling may omit onScrollBeginDrag.
  const webScroll = Platform.OS === "web" ? {
    onWheel: beginScroll,
    onKeyDown: (event: { nativeEvent: { key: string } }) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.nativeEvent.key)) beginScroll();
    },
  } : {};
  function handleScroll(y: number) {
    if (!dragging.current) return;
    let visible = 1;
    for (let i = 1; i < offsets.current.length; i++) {
      if (offsets.current[i] === undefined || offsets.current[i] > y + 20) break;
      visible = i;
    }
    remember(visible);
  }
  const ref = selection;
  const lastSelected = ref.endVerse ?? ref.verse;
  const selectedText = passageText(ref)!;
  function reportFailure() { Alert.alert("Die Aktion konnte nicht abgeschlossen werden."); }

  return <SafeAreaView style={styles.page}>
    <View style={styles.bar}>
      <Button title="‹ Zurück" onPress={back} />
      <Button title="Aa" label="Schriftgröße ändern" onPress={() => router.push("/schriftgroesse")} />
      <Button title={book.name + " " + number + " ▾"} onPress={() => { setPickerBook(book); setPicker("books"); }} />
    </View>
    <ScrollView key={textSize} ref={list} contentContainerStyle={styles.content} onContentSizeChange={anchorScroll}
      onTouchMove={beginScroll} onScrollBeginDrag={beginScroll} {...webScroll} scrollEventThrottle={96}
      onScroll={(e) => handleScroll(e.nativeEvent.contentOffset.y)}>
      <Text style={styles.edition}>Lutherbibel 1912</Text>
      <Text accessibilityRole="header" style={styles.heading}>{book.id === "psa" ? "Psalm" : book.name} {number}</Text>
      <ChapterIllustrations edition="luther" bookId={book.id} bookName={book.name} chapter={number} />
      {chapter.verses.map((verse) => {
        const selected = ref.verse <= verse.verse && verse.verse <= lastSelected;
        const select = () => { setSelection({ bookId, chapter: number, verse: verse.verse }); remember(verse.verse); };
        return <View key={verse.verse}
          onLayout={({ nativeEvent }) => {
            offsets.current[verse.verse] = nativeEvent.layout.y;
            if (verse.verse === layoutAnchor.current) anchorScroll();
          }}>
          <Text onPress={select} accessibilityLabel={"Vers " + verse.verse + ". " + verse.text}
            accessibilityRole="button" aria-pressed={selected} accessibilityState={{ selected }}
            style={[styles.verse, styles.body, selected && styles.selected, { fontSize: textSize, lineHeight: Math.round(textSize * 1.55) }]}>
            <Text style={styles.number}>{verse.verse}{'  '}</Text>
            <ScriptureNames text={verse.text} mentions={verseMentions({ bookId, chapter: number, verse: verse.verse })} />
          </Text>
        </View>;
      })}
      <View style={styles.bar}>{prev && <Button title="‹ Voriges Kapitel" onPress={() => openChapter(prev[0], prev[1])} />}
        {next && <Button title="Nächstes Kapitel ›" onPress={() => openChapter(next[0], next[1])} />}</View>
    </ScrollView>
    <View style={styles.tools}>
      <Text style={styles.reference}>{formatReference(ref)}</Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Lesezeichen" accessibilityState={{ selected: library.isBookmarked(ref) }}
          style={[styles.action, library.isBookmarked(ref) && styles.selected]} onPress={() => library.toggleBookmark(ref).catch(reportFailure)}>
          <ClassicIcon name="bookmark" color={colors.primary} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Favorit" accessibilityState={{ selected: library.isFavorite(ref) }}
          style={[styles.action, library.isFavorite(ref) && styles.selected]} onPress={() => library.toggleFavorite(ref, selectedText).catch(reportFailure)}>
          <ClassicIcon name="heart" color={colors.primary} /></Pressable>
        {!(bookId === "psa" && number === 119 && ref.verse <= 105 && lastSelected >= 105) &&
          <Pressable accessibilityRole="button" accessibilityLabel="Vers teilen" style={styles.action}
            onPress={() => Share.share({ message: selectedText + "\n" + formatReference(ref) + " · Lutherbibel 1912" }).catch(reportFailure)}>
            <ClassicIcon name="share" color={colors.primary} /></Pressable>}
      </View>
    </View>
    <Modal visible={picker !== null} animationType="slide" onRequestClose={() => setPicker(null)} presentationStyle="pageSheet">
      <SafeAreaView style={styles.page}><View style={styles.bar}>
        <Text style={styles.pickerTitle}>{picker === "books" ? "Buch wählen" : pickerBook.name}</Text>
        <Button title="Schließen" onPress={() => setPicker(null)} /></View>
        {picker === "books" && <BookTileGrid testID="reader-book-picker" edition="luther" books={editionBooks("luther")}
          onSelect={(entry) => { setPickerBook(getBook(entry.id)!); setPicker("chapters"); }} />}
        {picker === "chapters" && <ScrollView key={pickerBook.id} contentContainerStyle={styles.content}>
          <View style={styles.grid}>{Array.from({ length: pickerBook.chapterCount }, (_, i) =>
            <Button key={i} title={String(i + 1)} onPress={() => openChapter(pickerBook.id, i + 1)} />)}</View>
        </ScrollView>}</SafeAreaView>
    </Modal>
  </SafeAreaView>;
}
const useStyles = createThemedStyles((colors) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  bar: { paddingHorizontal: spacing.md, flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  heading: { fontFamily: classicTheme.serif, fontSize: 34, color: colors.primary, margin: spacing.sm, marginBottom: spacing.lg },
  pickerTitle: { fontFamily: classicTheme.serif, fontSize: 25, color: colors.text },
  edition: { marginHorizontal: spacing.sm, marginTop: spacing.lg, color: colors.accent, fontWeight: "600" },
  button: { minHeight: 44, minWidth: 44, justifyContent: "center", paddingHorizontal: spacing.sm },
  buttonText: { color: colors.primary, fontSize: 16, fontWeight: "600" },
  verse: { paddingVertical: spacing.sm, paddingHorizontal: spacing.sm, borderRadius: 8 },
  selected: { backgroundColor: colors.sage }, body: { color: colors.text, fontFamily: classicTheme.serif },
  number: { color: colors.accent, fontSize: 13, fontWeight: "700" },
  tools: { paddingHorizontal: spacing.md, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  reference: { flexShrink: 1, color: colors.primary, fontWeight: "600" }, actions: { flexDirection: "row" },
  action: { width: 44, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
}));
