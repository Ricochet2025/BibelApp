import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getBookmarks,
  getFavorites,
  toggleBookmark as toggleBookmarkStorage,
  toggleFavorite as toggleFavoriteStorage,
} from "../lib/storage";
import { Bookmark, FavoriteVerse, VerseRef } from "../types/bible";

type LibraryContextValue = {
  bookmarks: Bookmark[];
  favorites: FavoriteVerse[];
  isBookmarked: (ref: VerseRef) => boolean;
  isFavorite: (ref: VerseRef) => boolean;
  toggleBookmark: (ref: VerseRef) => Promise<void>;
  toggleFavorite: (ref: VerseRef, text: string) => Promise<void>;
};

const LibraryContext = createContext<LibraryContextValue | undefined>(undefined);

function sameRef(a: VerseRef, b: VerseRef) {
  return a.bookId === b.bookId && a.chapter === b.chapter && a.verse === b.verse;
}

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [favorites, setFavorites] = useState<FavoriteVerse[]>([]);

  useEffect(() => {
    getBookmarks().then(setBookmarks);
    getFavorites().then(setFavorites);
  }, []);

  return (
    <LibraryContext.Provider
      value={{
        bookmarks,
        favorites,
        isBookmarked: (ref) => bookmarks.some((b) => sameRef(b, ref)),
        isFavorite: (ref) => favorites.some((f) => sameRef(f, ref)),
        toggleBookmark: async (ref) => setBookmarks(await toggleBookmarkStorage(ref)),
        toggleFavorite: async (ref, text) => setFavorites(await toggleFavoriteStorage(ref, text)),
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used within LibraryProvider");
  return ctx;
}
