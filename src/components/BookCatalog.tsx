import { Link, router, useFocusEffect } from "expo-router";
import { useState, useCallback } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { type CatalogBook, type EditionId, editionBooks, editions, missingGerman } from "../data/readingEditions";
import { getBook, getVerse, formatReference } from "../data/bible";
import { foldSearchText } from "../lib/catalogSearch";
import { getReadingPosition, type ReadingPosition, useProfile } from "../lib/storage";
import { classicTheme, createThemedStyles, spacing, useColors, useClassicScheme } from "../theme";
import { preferredEdition } from "../data/editionNames";
import { ChapterShelf } from "./ChapterShelf";
import { BookOverview } from "./BookOverview";
import { BookTileGrid, tileGutter } from "./BookTileGrid";

const editionIds = Object.keys(editions) as EditionId[];

function Choice({ text, active, onPress }: { text: string; active?: boolean; onPress: () => void }) {
  const styles = useStyles();
  return <Pressable accessibilityRole={active === undefined ? "button" : "radio"} aria-checked={active} onPress={onPress}
    style={[styles.chip, active && styles.chosen]}><Text style={styles.buttonText}>{text}</Text></Pressable>;
}

function sendWish(book: string) {
  router.push({ pathname: "/feedback", params: { category: "book", book, language: "Deutsch" } });
}

export function BookCatalog({ inTab = false, preferInterests = false, initialEdition }: { inTab?: boolean; preferInterests?: boolean; initialEdition?:EditionId }) {
  const styles = useStyles();
  const colors = useColors();
  const scheme = useClassicScheme();
  const [lastRead, setLastRead] = useState<ReadingPosition | null>(null);
  useFocusEffect(useCallback(() => {
    let current = true;
    getReadingPosition().then((position) => { if (current) setLastRead(position); }).catch(() => undefined);
    return () => { current = false; };
  }, []));
  const [chosenEdition, setEdition] = useState<EditionId | null>(initialEdition??null);
  const [editionMenu, setEditionMenu] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CatalogBook | null>(null);
  const [wishes, setWishes] = useState(false);
  const profile = useProfile();
  const interests = profile?.scriptureInterests ?? [];
  const preferredBooks = interests.filter((i) => i.startsWith("book:")).map((i) => i.slice(5));
  const additional = preferredBooks.filter((id) => !getBook(id));
  const suggested = additional.length && !additional.some((id) => editionBooks("menge").some((b) => b.id === id))
    ? "septuaginta" : "menge";
  const edition = chosenEdition ?? (preferInterests ? suggested : preferredEdition(profile?.translation));
  const all = editionBooks(edition);
  const name = query.trim();
  const term = foldSearchText(name);
  const alias = name ? getBook(name)?.id : undefined;
  const matches = all.filter((b) => !term || foldSearchText(b.name).includes(term) || foldSearchText(b.id).includes(term) || alias === b.id);
  if (preferInterests) matches.sort((a, b) => Number(preferredBooks.includes(b.id)) - Number(preferredBooks.includes(a.id)));

  function close() {
    if (selected) setSelected(null);
    else if (router.canGoBack()) router.back();
    else router.replace("/(tabs)");
  }
  function openSection(index: number) {
    if (!selected) return;
    if (edition === "luther") router.push({ pathname: "/reader", params: { bookId: selected.id, chapter: index + 1, verse: 1 } });
    else router.push({ pathname: "/ausgabe", params: { edition, book: selected.id, section: index } });
  }
  let resumeLabel = "";
  if (lastRead) {
    if ("edition" in lastRead) {
      const book = editionBooks(lastRead.edition).find((b) => b.id === lastRead.bookId);
      if (book?.sections[lastRead.section]) resumeLabel = book.name + " · " + book.sections[lastRead.section] + " · " + editions[lastRead.edition].title;
    } else if (getVerse(lastRead)) resumeLabel = formatReference(lastRead) + " · Lutherbibel 1912";
  }
  function resume() {
    if (!lastRead) return;
    if ("edition" in lastRead) router.push({ pathname: "/ausgabe", params: { edition: lastRead.edition, book: lastRead.bookId, section: lastRead.section } });
    else router.push({ pathname: "/reader", params: { bookId: lastRead.bookId, chapter: lastRead.chapter,
      verse: lastRead.verse, endVerse: lastRead.endVerse } });
  }
  const editionLabel = wishes ? "Buchwünsche" : editions[edition].title + " · " + editions[edition].language;
  return <SafeAreaView style={styles.page} edges={inTab ? ["top", "left", "right"] : undefined}>
    {(!inTab || selected) && <View style={styles.bar}><Pressable accessibilityRole="button" onPress={close} style={styles.back}><Text style={styles.buttonText}>‹ Zurück</Text></Pressable></View>}
    <View style={[styles.headingRow, inTab && !selected && { paddingTop: spacing.md }]}>
      <Text accessibilityRole="header" style={styles.title}>{selected ? selected.name : inTab ? "Bibel" : "Alle Bücher"}</Text>
      {!selected && <Link href="/figuren" asChild><Pressable accessibilityRole="link" style={styles.back}>
        <Text style={styles.buttonText}>Figuren</Text>
      </Pressable></Link>}
      {inTab && !selected && <Pressable accessibilityRole="button" onPress={() => router.push({pathname:"/textsuche",params:{edition}})} style={styles.back}><Text style={styles.buttonText}>Textsuche</Text></Pressable>}
    </View>
    {selected && <ScrollView contentContainerStyle={styles.chapters}>
      <Text style={styles.subtitle}>{editions[edition].title} · {editions[edition].language}</Text>
      <BookOverview key={edition + ":" + selected.id} edition={edition} book={selected} />
      <ChapterShelf key={edition+selected.id} book={selected} edition={edition} open={openSection}/>
    </ScrollView>}
    <BookTileGrid key={wishes ? "wishes" : edition} testID="catalog-book-grid" edition={edition} books={wishes ? [] : matches}
      preferredBooks={preferredBooks} hidden={!!selected} onSelect={(book) => {
        setEdition(edition);
        setSelected(book);
        setEditionMenu(false);
      }}
      header={<View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={"Ausgabe wählen, " + editionLabel}
          accessibilityState={{ expanded: editionMenu }} onPress={() => setEditionMenu((open) => !open)} style={styles.editionButton}>
          <Text style={styles.editionName}>{editionLabel}</Text>
          <View aria-hidden style={[styles.chevron, editionMenu && styles.chevronUp]} />
        </Pressable>
        {editionMenu && <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Bibelausgabe">
          {editionIds.map((id) => <Choice key={id} active={!wishes && edition === id}
            text={editions[id].title + " · " + editions[id].language} onPress={() => {
              setEdition(id);
              setWishes(false);
              setEditionMenu(false);
            }} />)}
          <Choice text="Buchwünsche" active={wishes} onPress={() => { setWishes(true); setEditionMenu(false); }} />
        </View>}
        {!!resumeLabel && !wishes && !term && <Pressable accessibilityRole="link" onPress={resume} style={styles.resume}>
          <Text style={styles.note}>Zuletzt gelesen</Text><Text style={styles.item}>{resumeLabel} ›</Text>
        </Pressable>}
        {wishes && <View><Text style={styles.subtitle}>Für diese Schriften fehlt eine eigene deutsche Lesefassung im Katalog.</Text>
          {missingGerman.map((b) => <Pressable accessibilityRole="button" key={b} style={styles.row} onPress={() => sendWish(b)}>
            <Text style={styles.item}>{b}</Text><Text style={styles.note}>Auf Deutsch wünschen ›</Text></Pressable>)}
          <Choice text="Weitere Schrift oder Ausgabe wünschen" onPress={() => sendWish("")} /></View>}
      </View>}
      empty={wishes ? undefined : <Text style={[styles.subtitle, styles.header]}>Kein Buch gefunden.</Text>} />
    {!selected && !wishes && <View style={styles.searchBar}>
      <TextInput keyboardAppearance={scheme} value={query} onChangeText={setQuery} accessibilityLabel="Buch suchen" placeholder={"Buch suchen · " + all.length + " Bücher"}
        placeholderTextColor={colors.textMuted} autoCorrect={false} clearButtonMode="while-editing" style={styles.input} />
    </View>}
  </SafeAreaView>;
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  bar: { paddingHorizontal: spacing.md },
  back: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: spacing.sm },
  headingRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.lg, gap: spacing.sm },
  resume: { paddingVertical: spacing.sm, marginBottom: spacing.sm },
  title: { flex: 1, fontFamily: classicTheme.serif, fontSize: 32, color: colors.primary, marginBottom: spacing.sm },
  chapters: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  header: { paddingHorizontal: tileGutter / 2 },
  editionButton: { flexDirection: "row", gap: spacing.sm, alignItems: "center", minHeight: 44, marginBottom: spacing.sm,
    alignSelf: "flex-start", maxWidth: "100%", paddingRight: spacing.sm },
  editionName: { flexShrink: 1, color: colors.primary, fontSize: 16, fontWeight: "600" },
  chevron: { width: 8, height: 8, borderBottomWidth: 1.6, borderRightWidth: 1.6, borderColor: colors.primary,
    transform: [{ translateY: -2 }, { rotate: "45deg" }] },
  chevronUp: { transform: [{ translateY: 2 }, { rotate: "225deg" }] },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: spacing.md },
  chip: { minHeight: 44, justifyContent: "center", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chosen: { backgroundColor: colors.sage, borderColor: colors.primary },
  buttonText: { color: colors.primary, fontWeight: "600", fontSize: 15 },
  subtitle: { fontSize: 16, lineHeight: 22, color: colors.textMuted, marginVertical: spacing.md },
  row: { minHeight: 52, justifyContent: "center", paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  item: { fontFamily: classicTheme.serif, fontSize: 20, color: colors.text },
  note: { color: colors.textMuted, fontSize: 13, marginTop: 3 },
  searchBar: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, backgroundColor: colors.surface, color: colors.text, fontSize: 16 },
}));
