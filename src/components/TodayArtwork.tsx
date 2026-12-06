import { todayArtwork } from "../data/classicArtwork";
import type { VerseRef } from "../types/bible";
import { ClassicArtwork } from "./ClassicArtwork";

export function TodayArtwork({ verse, endVerse, contentId, onLoad }: { verse?: VerseRef; endVerse?: number; contentId: string; onLoad?: () => void }) {
  const artwork = todayArtwork(contentId, verse, "luther", endVerse);
  const dedicated = artwork.id.startsWith("img_") || artwork.id.startsWith("motif-");
  return <ClassicArtwork artwork={artwork} onLoad={onLoad} testID={dedicated ? "today-artwork-specific" : "today-artwork-" + artwork.id} />;
}
