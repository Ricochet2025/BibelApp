import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { getChapter } from "../data/bible";
import {
  editions,
  editionBooks,
  sectionText,
  type EditionId,
  type CatalogBook,
} from "../data/readingEditions";
import { sectionMentions, verseMentions } from "../data/figureMentions";
import { classicTheme, readingFontSize, useColors } from "../theme";
import { saveReadingPosition, useProfile } from "../lib/storage";
import { addEntry } from "../lib/journal";
import type { PassageRef } from "../types/bible";
import { ReadingBackdrop } from "./ReadingBackdrop";
import { sectionArt } from "./ChapterShelf";
import { ChapterIllustrations } from "./ChapterIllustrations";
import { ScriptureNames } from "./ScriptureNames";
import { EditionCredit } from "./EditionCredit";

type Section = { book: CatalogBook; index: number };
type Row = Section & { key: string; text: string; heading?: boolean; verse?: number; offset?: number };
function sectionRows(edition: EditionId, s: Section, anchor = 1, startOffset = 0): Row[] {
  const { book, index } = s;
  const prefix = book.id + "/" + index + "/";
  const heading = {
    ...s,
    key: prefix + "header",
    text: book.name + " · " + book.sections[index],
    heading: true,
  };
  if (edition === "luther") {
    const verses = getChapter(book.id, index + 1)?.verses ?? [];
    return [
      heading,
      ...verses.slice(anchor - 1).map((v) => ({ ...s, key: prefix + v.verse, text: v.text, verse: v.verse })),
    ];
  }
  const text = sectionText(edition, book.id, index) ?? "";
  const rows: Row[] = [heading];
  let offset = 0;
  for (const match of text.matchAll(/\n\s*\n/g)) {
    rows.push({ ...s, key: prefix + offset, text: text.slice(offset, match.index), offset });
    offset = match.index + match[0].length;
  }
  rows.push({ ...s, key: prefix + offset, text: text.slice(offset), offset });
  return rows.filter((r) => r.heading || (r.offset ?? 0) >= startOffset);
}
export function ReadingStream({
  edition,
  book,
  index,
  startOffset = 0,
  location,
  onSelect,
  onVisible,
}: {
  edition: EditionId;
  book: CatalogBook;
  index: number;
  startOffset?: number;
  location?: PassageRef;
  onSelect?: (ref: PassageRef) => void;
  onVisible?: (s: Section) => void;
}) {
  const colors = useColors();
  const size = readingFontSize(useProfile()?.textSize);
  const { width, height, fontScale } = useWindowDimensions();
  const wide = width >= 650 && width > height * 1.14;
  const artShare = wide ? 51 : height < 620 || size * fontScale > 28 ? 36 : 49;
  const shade = wide
    ? "linear-gradient(to right, transparent 26%, rgba(17,30,22,0.26) 42%, rgba(17,30,22,0.84) 51%, #111e16 68%)"
    : `linear-gradient(to bottom, transparent 0%, transparent ${artShare - 20}%, rgba(17,30,22,0.74) ${artShare}%, rgba(17,30,22,0.93) 100%)`;
  const books = editionBooks(edition);
  const order = useMemo(
    () => books.flatMap((b) => b.sections.map((_, i) => ({ book: b, index: i }))),
    [books],
  );
  const first = order.findIndex((s) => s.book === book && s.index === index);
  const [count, setCount] = useState(2);
  const [initialVerse] = useState(location?.verse ?? 1);
  const [section, setSection] = useState<Section>({ book, index });
  const artwork = useMemo(() => sectionArt(edition, section.book, section.index), [edition, section]);
  const rows = useMemo(
    () =>
      order
        .slice(first, first + count)
        .flatMap((s, i) => sectionRows(edition, s, i === 0 ? initialVerse : 1, i === 0 ? startOffset : 0)),
    [edition, order, first, count, initialVerse, startOffset],
  );
  const visibleRef = useRef(onVisible);
  useEffect(() => {
    visibleRef.current = onVisible;
  }, [onVisible]);
  const range = useRef(location);
  const last = useRef("");
  const [onView] = useState(
    () =>
      ({ viewableItems }: { viewableItems: { isViewable: boolean; item: Row }[] }) => {
        const row =
          viewableItems.find((v) => v.isViewable && !v.item.heading)?.item ?? viewableItems[0]?.item;
        if (!row) return;
        const pos = row.verse ?? (row.book === book && row.index === index ? initialVerse : 1);
        const key = row.book.id + "/" + row.index + "/" + pos;
        if (last.current === key) return;
        last.current = key;
        setSection((s) =>
          s.book === row.book && s.index === row.index ? s : { book: row.book, index: row.index },
        );
        visibleRef.current?.(row);
        const end = range.current;
        void saveReadingPosition(
          edition === "luther"
            ? {
                bookId: row.book.id,
                chapter: row.index + 1,
                verse: pos,
                ...(end && end.bookId === row.book.id && end.chapter === row.index + 1 && end.verse === pos
                  ? { endVerse: end.endVerse }
                  : {}),
              }
            : { edition, bookId: row.book.id, section: row.index },
        ).catch(() => undefined);
      },
  );
  const [viewConfig] = useState({ viewAreaCoveragePercentThreshold: 15, minimumViewTime: 180 });
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        void addEntry(
          "reading",
          [edition, section.book.id, section.index].join("/"),
          section.book.name + " · " + section.book.sections[section.index] + " · " + editions[edition].title,
        ).catch(() => undefined);
      }, 1200);
      return () => clearTimeout(timer);
    }, [section, edition]),
  );
  const atStart = section.book === book && section.index === index;
  const chapter = /^Kapitel (\d+)$/.exec(section.book.sections[section.index]);
  const more = useCallback(
    () => setCount((n) => Math.min(order.length - first, n + 2)),
    [first, order.length],
  );
  return (
    <View style={[styles.page, { flexDirection: wide ? "row" : "column" }]}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, wide && { right: "32%" }]}>
        <ReadingBackdrop art={artwork} />
      </View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundImage: shade }]} />
      <View style={[styles.picture, { flex: artShare }]}>
        <ChapterIllustrations edition={edition} bookId={section.book.id} bookName={section.book.name}
          chapter={chapter ? Number(chapter[1]) : undefined}>
          <Text style={{ color: colors.primary, fontWeight: "600" }}>{editions[edition].title}</Text>
          <EditionCredit edition={edition} />
          {atStart && index > 0 && (
            <Text accessibilityRole="link" style={[styles.detailLink, { color: colors.primary }]}
              onPress={() => router.setParams(edition === "luther"
                ? { chapter: String(index), verse: "1", endVerse: undefined }
                : { section: String(index - 1), offset: "0" })}>
              ‹ {book.sections[index - 1]}
            </Text>
          )}
          {atStart && (initialVerse > 1 || startOffset > 0) && (
            <Text accessibilityRole="link" style={[styles.detailLink, { color: colors.primary }]}
              onPress={() => router.setParams(edition === "luther" ? { verse: "1", endVerse: undefined } : { offset: "0" })}>
              Ab Kapitelanfang lesen ↑
            </Text>
          )}
        </ChapterIllustrations>
      </View>
      <View style={{ flex: 100 - artShare, minHeight: 0, minWidth: 0 }}>
        <FlatList
          testID="reading-stream"
          style={{ flex: 1 }}
          data={rows}
          keyExtractor={(row) => row.key}
          onEndReached={more}
          onEndReachedThreshold={0.75}
          onViewableItemsChanged={onView}
          viewabilityConfig={viewConfig}
          initialNumToRender={12}
          contentContainerStyle={styles.column}
          renderItem={({ item }) => {
            const { book: b, index: i } = item;
            if (item.heading) {
              const title = b.id === "psa" && /^Kapitel \d+$/.test(b.sections[i])
                ? b.sections[i].replace("Kapitel", "Psalm") : item.text;
              return (
                <View style={styles.heading}>
                  <Text style={[styles.edition, { color: colors.imageText }]}>{editions[edition].title}</Text>
                  <Text accessibilityRole="header" style={[styles.title, { color: colors.imageText }]}>{title}</Text>
                </View>
              );
            }
            const verse = item.verse;
            const selected =
              !!verse &&
              location?.bookId === b.id &&
              location.chapter === i + 1 &&
              location.verse <= verse &&
              verse <= (location.endVerse ?? location.verse);
            const mentions =
              edition === "luther"
                ? verseMentions({ bookId: b.id, chapter: i + 1, verse: verse! })
                : sectionMentions(edition, b.id, i);
            return (
              <View style={[styles.passage, selected && styles.selected]}>
                <Text
                  selectable={!verse}
                  onPress={verse ? () => onSelect?.({ bookId: b.id, chapter: i + 1, verse }) : undefined}
                  style={{
                    paddingVertical: 7,
                    color: colors.imageText,
                    fontFamily: classicTheme.serif,
                    fontSize: size,
                    lineHeight: Math.round(size * 1.55),
                  }}
                >
                  {verse && <Text style={{ color: colors.imageText, fontSize: 13, fontWeight: "600" }}>{verse} </Text>}
                  <ScriptureNames color={colors.imageText} text={item.text} offset={item.offset ?? 0} mentions={mentions} />
                </Text>
              </View>
            );
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, minHeight: 0, backgroundColor: "#111e16" },
  picture: { alignItems: "flex-end", padding: 12 },
  column: { width: "100%", maxWidth: 700, alignSelf: "center", paddingHorizontal: 24, paddingBottom: 36 },
  heading: { paddingTop: 16, paddingBottom: 8, gap: 4 },
  edition: { fontSize: 13, fontWeight: "600", letterSpacing: 0.6 },
  title: { fontFamily: classicTheme.serif, fontSize: 32, lineHeight: 40 },
  passage: { borderLeftWidth: 2, borderLeftColor: "transparent", paddingLeft: 8, marginLeft: -10 },
  selected: { borderLeftColor: "#e5d5ad" },
  detailLink: { paddingVertical: 12, textDecorationLine: "underline" },
});
