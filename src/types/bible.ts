export type Verse = {
  verse: number;
  text: string;
};

export type Chapter = {
  chapter: number;
  verses: Verse[];
};

export type Book = {
  id: string;
  name: string;
  testament: "AT" | "NT";
  chapters: Chapter[];
};

export type VerseRef = {
  bookId: string;
  chapter: number;
  verse: number;
};

export type PassageRef = VerseRef & { endVerse?: number };

export function samePassage(a: PassageRef, b: PassageRef) {
  return a.bookId === b.bookId && a.chapter === b.chapter && a.verse === b.verse &&
    (a.endVerse ?? a.verse) === (b.endVerse ?? b.verse);
}

export type Bookmark = PassageRef & {
  createdAt: string;
};

export type FavoriteVerse = PassageRef & {
  text: string;
  createdAt: string;
};
