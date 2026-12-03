import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getBookmarks,
  getFavorites,
  toggleBookmark as toggleBookmarkStorage,
  toggleFavorite as toggleFavoriteStorage,
} from "../lib/storage";
import { samePassage, type Bookmark, type FavoriteVerse, type PassageRef } from "../types/bible";

type LibraryContextValue = {
  bookmarks: Bookmark[];
  favorites: FavoriteVerse[];
  isBookmarked: (ref: PassageRef) => boolean;
  isFavorite: (ref: PassageRef) => boolean;
  toggleBookmark: (ref: PassageRef) => Promise<void>;
  toggleFavorite: (ref: PassageRef, text: string) => Promise<void>;
};

const LibraryContext = createContext<LibraryContextValue | undefined>(undefined);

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
        isBookmarked: (ref) => bookmarks.some((b) => samePassage(b, ref)),
        isFavorite: (ref) => favorites.some((f) => samePassage(f, ref)),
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
