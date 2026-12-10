import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { bookBackground, chapterArtwork } from "../data/classicArtwork";
import { editionBooks, type CatalogBook, type EditionId } from "../data/readingEditions";
import focusPoints from "../../Themes/Classic/motive/Kachelfokus.json";
import { getVerse } from "../data/bible";
import { ClassicArtwork } from "./ClassicArtwork";
import { classicTheme, useColors } from "../theme";

export function sectionArt(edition: EditionId, book: CatalogBook, index: number) {
  const match = /^Kapitel (\d+)$/.exec(book.sections[index]);
  const chapter = match ? Number(match[1]) : 0;
  // These historical German editions share canonical chapter subjects. Only reuse chapter imagery,
  // never infer an exact parallel verse from the numbering of another translation.
  const source = edition === "elberfelder1905" || edition === "schlachter1951" ? "luther" : edition;
  const art = chapterArtwork(source, book.id, chapter)[0] ?? bookBackground(book.id);
  // Keep the shepherd’s face in the wide chapter header as well as in a square tile.
  if (art.id === "img_000001") return { ...art, focus: { x: 0.4, y: 0.24 } };
  const point = (focusPoints as Record<string, number[]>)[art.id];
  return point ? { ...art, focus: { x: point[0], y: point[1] } } : art;
}

export function ChapterShelf({
  edition,
  book,
  open,
}: {
  edition: EditionId;
  book: CatalogBook;
  open: (index: number) => void;
}) {
  const colors = useColors();
  const [group, setGroup] = useState(0);
  const start = group * 12;
  return (
    <View style={{ gap: 10 }}>
      {book.sections.length > 12 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {Array.from({ length: Math.ceil(book.sections.length / 12) }, (_, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityState={{ selected: group === i }}
              onPress={() => setGroup(i)}
              style={{
                padding: 10,
                borderRadius: 10,
                backgroundColor: group === i ? colors.sage : colors.surface,
              }}
            >
              <Text style={{ color: colors.primary }}>
                {i * 12 + 1}–{Math.min(book.sections.length, (i + 1) * 12)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      {book.sections.slice(start, start + 12).map((label, i) => {
        const index = start + i,
          art = sectionArt(edition, book, index);
        const excerpt =
          edition === "luther"
            ? getVerse({ bookId: book.id, chapter: index + 1, verse: 1 })?.text
            : undefined;
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            onPress={() => open(index)}
            style={{
              backgroundColor: colors.surface,
              borderRadius: 14,
              overflow: "hidden",
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
            }}
          >
            <View style={{ width: 80, height: 78 }}>
              <ClassicArtwork artwork={art} />
            </View>
            <View style={{ flex: 1, paddingVertical: 8, paddingRight: 12 }}>
              <Text style={{ color: colors.primary, fontFamily: classicTheme.serif, fontSize: 21 }}>
                {label}
              </Text>
              <Text numberOfLines={2} style={{ color: colors.textMuted, fontSize: 14 }}>
                {excerpt ?? art.title}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
export function catalogBook(edition: EditionId, bookId: string) {
  return editionBooks(edition).find((b) => b.id === bookId);
}
