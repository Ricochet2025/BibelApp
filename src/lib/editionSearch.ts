import { getBook } from "../data/bible";
import { editionBooks, sectionText, type HistoricalEdition } from "../data/readingEditions";
import { foldSearchText } from "./catalogSearch";

export type SectionHit = { bookId: string; section: number; offset: number; text: string; label: string };
export function searchSections(edition: HistoricalEdition, query: string) {
  const hits: SectionHit[] = [];
  if (!query.trim()) return hits;
  const ref = /^(.+?)\s*(\d+)\s*(?:[:,]\s*(\d+))?$/u.exec(query.trim());
  const books = editionBooks(edition);
  const target =
    ref &&
    (getBook(ref[1])?.id ?? books.find((b) => foldSearchText(b.name) === foldSearchText(ref[1].trim()))?.id);
  const words = foldSearchText(query.trim()).split(/\s+/);
  for (const book of books) {
    if (target && target !== book.id) continue;
    for (const [section, label] of book.sections.entries()) {
      if (target && label !== "Kapitel " + Number(ref![2])) continue;
      const text = sectionText(edition, book.id, section) ?? "";
      for (const match of text.matchAll(/[^\n]+/g)) {
        const line = match[0],
          verse = /^\s*(\d+)\s+/.exec(line)?.[1];
        if (target ? ref![3] && verse !== ref![3] : !words.every((w) => foldSearchText(line).includes(w)))
          continue;
        // The reader lays out paragraphs, which may contain several lines in the Menge edition.
        const offset = text.lastIndexOf("\n\n", match.index - 1);
        hits.push({
          bookId: book.id,
          section,
          offset: offset < 0 ? 0 : offset + 2,
          text: line,
          label: book.name + " · " + label + (verse ? ", Vers " + verse : ""),
        });
        if (hits.length === 300) return hits;
      }
    }
  }
  return hits;
}
