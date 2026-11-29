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

export type Bookmark = VerseRef & {
  createdAt: string;
};

export type FavoriteVerse = VerseRef & {
  text: string;
  createdAt: string;
};
