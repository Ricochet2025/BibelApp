import type { Chapter, PassageRef, Verse, VerseRef } from "../types/bible";
import bookNames from "./bookNames.json";
import luther1912 from "./luther1912.json";

type BookId = keyof typeof luther1912;


function foldText(value: string) {
  return value.normalize("NFC").toLowerCase()
    .replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");
}

function bookKey(name: string) {
  return foldText(name).replace(/[.\s]/g, "");
}

export type BibleBook = { id: BookId; name: string; testament: "AT" | "NT"; chapterCount: number };

export const books: BibleBook[] = (Object.keys(bookNames) as BookId[]).map((id, index) => ({
  id,
  name: bookNames[id][0],
  testament: index < 39 ? "AT" : "NT",
  chapterCount: luther1912[id].length,
}));

const booksByName = new Map<string, BibleBook>();
for (const book of books) {
  const aliases = bookNames[book.id][1].split(" ").filter(Boolean);
  for (const name of [book.id, book.name, ...aliases]) {
    booksByName.set(bookKey(name), book);
  }
}

export function getBook(id: string): BibleBook | undefined {
  return booksByName.get(bookKey(id));
}

export function getChapter(bookId: string, chapter: number): Chapter | undefined {
  const book = getBook(bookId);
  const texts = book && luther1912[book.id][chapter - 1];
  if (texts) {
    return { chapter, verses: texts.map((text, index) => ({ verse: index + 1, text })) };
  }
}

export function getVerse(ref: VerseRef): Verse | undefined {
  const book = getBook(ref.bookId);
  const text = book && luther1912[book.id][ref.chapter - 1]?.[ref.verse - 1];
  if (text) return { verse: ref.verse, text };
}

export function passageText(ref: PassageRef): string | undefined {
  const end = ref.endVerse ?? ref.verse;
  const book = getBook(ref.bookId);
  const chapter = book && luther1912[book.id][ref.chapter - 1];
  if (!chapter || !Number.isInteger(ref.verse) || ref.verse < 1 ||
    !Number.isInteger(end) || end < ref.verse || end > chapter.length) return undefined;
  return chapter.slice(ref.verse - 1, end).join(" ");
}

export function formatReference(ref: PassageRef): string {
  const book = getBook(ref.bookId);
  const name = book?.id === "psa" ? "Psalm" : (book?.name ?? ref.bookId);
  const end = ref.endVerse && ref.endVerse > ref.verse ? "–" + ref.endVerse : "";
  return `${name} ${ref.chapter},${ref.verse}${end}`;
}

const verseCount = books.reduce((total, book) =>
  luther1912[book.id].reduce((count, chapter) => count + chapter.length, total), 0);

export function randomVerse(): VerseRef {
  let offset = Math.floor(Math.random() * verseCount);
  for (const book of books) {
    const chapters = luther1912[book.id];
    for (let index = 0; index < chapters.length; index++) {
      if (offset < chapters[index].length) {
        return { bookId: book.id, chapter: index + 1, verse: offset + 1 };
      }
      offset -= chapters[index].length;
    }
  }
  throw new Error("Unbekannte Versposition");
}

export type SearchResult = VerseRef & { text: string };

let searchIndex: Map<BookId, string[][]> | undefined;

export function searchBible(query: string): SearchResult[] {
  const term = query.trim();
  if (!term) return [];

  const reference = /^(.+?)\s*(\d+)\s*(?:[:,]\s*(\d+))?$/u.exec(term);
  if (reference) {
    const book = getBook(reference[1]);
    if (book) {
      const chapter = Number(reference[2]);
      const texts = luther1912[book.id][chapter - 1] ?? [];
      if (reference[3]) {
        const verse = Number(reference[3]);
        const text = texts[verse - 1];
        return text ? [{ bookId: book.id, chapter, verse, text }] : [];
      }
      return texts.map((text, index) => ({ bookId: book.id, chapter, verse: index + 1, text }));
    }
  }

  // Build once, only when someone uses text search. Rendering and reference
  // lookups continue to use the unchanged German spelling in the source.
  if (!searchIndex) {
    searchIndex = new Map(books.map(({ id }) => [
      id, luther1912[id].map((texts) => texts.map(foldText)),
    ]));
  }
  const words = foldText(term).split(/\s+/);
  const results: SearchResult[] = [];
  for (const [bookId, chapters] of searchIndex) {
    chapters.forEach((texts, c) => {
      texts.forEach((text, v) => {
        if (words.every((word) => text.includes(word))) {
          results.push({ bookId, chapter: c + 1, verse: v + 1, text: luther1912[bookId][c][v] });
        }
      });
    });
  }
  return results;
}
