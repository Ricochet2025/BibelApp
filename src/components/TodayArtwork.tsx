import { todayArtwork } from "../data/classicArtwork";
import type { VerseRef } from "../types/bible";
import { ClassicArtwork } from "./ClassicArtwork";

export function TodayArtwork({ verse, contentId }: { verse?: VerseRef; contentId: string }) {
  const artwork = todayArtwork(contentId, verse);
  const dedicated = artwork.id.startsWith("img_") || artwork.id.startsWith("motif-");
  return <ClassicArtwork artwork={artwork} testID={dedicated ? "today-artwork-specific" : "today-artwork-" + artwork.id} />;
}
