import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ClassicIcon } from "../components/ClassicIcon";
import { ChapterShelf, catalogBook } from "../components/ChapterShelf";
import { ReadingStream } from "../components/ReadingStream";
import { BookTileGrid } from "../components/BookTileGrid";
import { useLibrary } from "../context/LibraryContext";
import { formatReference, getBook, getChapter, passageText } from "../data/bible";
import { editionBooks } from "../data/readingEditions";
import { saveReadingPosition } from "../lib/storage";
import { classicTheme, createThemedStyles, spacing, useColors } from "../theme";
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
  const { bookId, chapter: number } = location;
  const book = getBook(bookId)!;
  const first=catalogBook("luther",bookId)!;
  const [active,setActive]=useState({book:first,index:number-1});
  const [selection,setSelection]=useState(location);
  const [picker,setPicker]=useState<"books"|"chapters"|null>(null);
  const [pickerBook,setPickerBook]=useState(book);
  const library=useLibrary();
  function openChapter(id:string,value:number){
    setPicker(null);
    router.setParams({bookId:id,chapter:String(value),verse:"1",endVerse:undefined});
  }
  const ref = selection;
  const lastSelected = ref.endVerse ?? ref.verse;
  const selectedText = passageText(ref)!;
  function reportFailure() { Alert.alert("Die Aktion konnte nicht abgeschlossen werden."); }

  return <SafeAreaView style={styles.page}>
    <View style={styles.bar}>
      <Button title="‹ Zurück" onPress={back} />
      <Button title="Aa" label="Schriftgröße ändern" onPress={() => router.push("/schriftgroesse")} />
      <Button title={active.book.name + " " + (active.index+1) + " ▾"} onPress={() => { setPickerBook(getBook(active.book.id)!); setPicker("books"); }} />
    </View>
    <ReadingStream edition="luther" book={first} index={number-1} location={selection}
      onVisible={row=>setActive(prev=>prev.book===row.book&&prev.index===row.index?prev:{book:row.book,index:row.index})}
      onSelect={ref=>{setSelection(ref);void saveReadingPosition(ref)}}/>
    <View style={styles.tools}>
      <Text style={styles.reference}>{formatReference(ref)}</Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Lesezeichen" accessibilityState={{ selected: library.isBookmarked(ref) }}
          style={[styles.action, library.isBookmarked(ref) && styles.selected]} onPress={() => library.toggleBookmark(ref).catch(reportFailure)}>
          <ClassicIcon name="bookmark" color={colors.primary} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Favorit" accessibilityState={{ selected: library.isFavorite(ref) }}
          style={[styles.action, library.isFavorite(ref) && styles.selected]} onPress={() => library.toggleFavorite(ref, selectedText).catch(reportFailure)}>
          <ClassicIcon name="heart" color={colors.primary} /></Pressable>
        {!(ref.bookId === "psa" && ref.chapter === 119 && ref.verse <= 105 && lastSelected >= 105) &&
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
          <ChapterShelf edition="luther" book={catalogBook("luther",pickerBook.id)!} open={i=>openChapter(pickerBook.id,i+1)}/>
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
