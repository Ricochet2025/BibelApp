import catalog from "./classicDisplayCatalog.json";
import bookMotifCatalog from "../../Themes/Classic/motive/buchmotive.json";
import references from "../../Themes/Classic/motive/stellen.json";
import oldTestamentReadings from "../../Themes/Classic/motive/lesungsmotive-at.json";
import wisdomReadings from "../../Themes/Classic/motive/lesungsmotive-weisheit.json";
import newTestamentReadings from "../../Themes/Classic/motive/lesungsmotive-nt.json";
import tileFocalPoints from "../../Themes/Classic/motive/Kachelfokus.json";
import { getBook, getVerse } from "./bible";
import { classicImageFiles, type ImageFile } from "./classicImageFiles";
import type { EditionId } from "./readingEditions";
import type { VerseRef } from "../types/bible";

export type Artwork = ImageFile & {
  id: string;
  title: string;
  focus: { x: number; y: number };
};

export type PassageIllustration = Artwork & { start: number; end: number; verses?: number[] };
type PassageEntry = { edition: string; bookId: string; chapter: number; start: number; end: number; verses?: number[]; section?: number[] };
const neutralFocus = { x: 0.5, y: 0.5 };
const tileFocusById: Record<string, number[] | undefined> = tileFocalPoints;
const chapterImages = new Map<string, PassageIllustration[]>();
const sectionImages = new Map<string, PassageIllustration[]>();
const sourceImages = new Map<string, Artwork>();
const motifImages = new Map<string, Artwork>();
const readingMotifs: Readonly<Record<string, string | undefined>> = {
  ...oldTestamentReadings, ...wisdomReadings, ...newTestamentReadings,
};
const bookMotifs: Readonly<Record<string, string | undefined>> = bookMotifCatalog.books;
const bookCaptions: Readonly<Record<string, string | undefined>> = bookMotifCatalog.captions;

function thumbnailFocus(id: string, file: ImageFile) {
  const point = tileFocusById[id];
  if (!point) return neutralFocus;
  // Remaining focal point after optimize-motif.py has cropped the full image to a square.
  const side = Math.min(file.width, file.height);
  function withinSquare(position: number, dimension: number) {
    const pixel = position * dimension;
    const origin = Math.max(0, Math.min(dimension - side, Math.round(pixel - side / 2)));
    return (pixel - origin) / side;
  }
  return { x: withinSquare(point[0], file.width), y: withinSquare(point[1], file.height) };
}

function indexPassage(entry: PassageEntry, image: Artwork) {
  const { bookId, chapter, edition, start, end, verses } = entry;
  const key = [edition, bookId, chapter].join("/");
  const list = chapterImages.get(key) ?? [];
  list.push({ ...image, start, end, verses });
  chapterImages.set(key, list);
  if (entry.section) {
    const [first, last] = entry.section;
    const sections = sectionImages.get(key) ?? [];
    sections.push({ ...image, start: first, end: last });
    sectionImages.set(key, sections);
  }
}

const originals: Record<string, ImageFile["source"]> = {
  img_000001: require("../../Themes/Classic/bilder/img_000001_v002.png"),
  img_000002: require("../../Themes/Classic/bilder/img_000002_v002.png"),
  img_000003: require("../../Themes/Classic/bilder/img_000003_v002.png"),
  img_000004: require("../../Themes/Classic/bilder/img_000004_v002.png"),
  img_000005: require("../../Themes/Classic/bilder/img_000005_v002.png"),
};

export const classicPassages = catalog.originals.flatMap((image) => {
  const book = getBook(image.bookId);
  if (!book) return [];
  const ref = { bookId: book.id, chapter: image.chapter, verse: image.verse };
  // Only release the archived illustration if its catalog wording actually appears at this coordinate.
  if (!getVerse(ref)?.text.includes(image.overlay) || !originals[image.id]) return [];
  return [{
    id: image.id, ref, overlay: image.overlay, source: originals[image.id], title: image.title,
    width: image.width, height: image.height, focus: image.focus,
  }];
});

// A dedicated original takes priority over later interpretations of the same verse.
for (const original of classicPassages) {
  const { bookId, chapter, verse } = original.ref;
  indexPassage({ edition: "luther", bookId, chapter, start: verse, end: verse }, original);
}

for (const entry of references) {
  const file = classicImageFiles[entry.id];
  if (!file) continue;
  const image = { ...file, id: entry.id, title: entry.title, focus: neutralFocus };
  motifImages.set(entry.id, image);
  if (entry.sourceId !== undefined) {
    sourceImages.set(entry.sourceId, image);
    continue;
  }
  indexPassage(entry, image);
  for (const edition of entry.parallelEditions ?? []) {
    indexPassage({ ...entry, edition }, image);
  }
  for (const ref of entry.alternateReferences ?? []) {
    indexPassage({ ...ref, bookId: entry.bookId }, image);
  }
}

const standardSources: Record<string, ImageFile["source"]> = {
  wiese: require("../../Themes/Classic/standardbilder/wiese.jpg"),
  wald: require("../../Themes/Classic/standardbilder/wald.jpg"),
  gewebe: require("../../Themes/Classic/standardbilder/gewebe.jpg"),
  wasser: require("../../Themes/Classic/standardbilder/wasser.jpg"),
};
const standards = new Map<string, Artwork>();
for (const image of catalog.standards) {
  const id = image.id.slice("classic-standard-".length);
  if (standardSources[id]) standards.set(id, { id, title: image.title, source: standardSources[id],
    width: image.width, height: image.height, focus: image.focus });
}

// Preserve all four previously assigned backgrounds. Redistribute only the retired slot.
const originalSlots = ["wiese", "wald", null, "gewebe", "wasser"] as const;
const activeSlots = ["wiese", "wald", "gewebe", "wasser"] as const;
function standardArtwork(contentId: string): Artwork {
  let hash = 2166136261;
  for (const char of contentId) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  const value = hash >>> 0;
  const id = originalSlots[value % originalSlots.length]
    ?? activeSlots[Math.floor(value / originalSlots.length) % activeSlots.length];
  return standards.get(id)!;
}

export function chapterArtwork(edition: EditionId, bookId: string, chapter: number): readonly PassageIllustration[] {
  return chapterImages.get(edition + "/" + bookId + "/" + chapter) ?? [];
}

export function artworkFor(ref: VerseRef, edition: EditionId = "luther") {
  const bookId = edition === "luther" ? (getBook(ref.bookId)?.id ?? ref.bookId) : ref.bookId;
  return chapterArtwork(edition, bookId, ref.chapter).find((image) =>
    image.start <= ref.verse && image.end >= ref.verse && (!image.verses || image.verses.includes(ref.verse))
  );
}

export function bookBackground(bookId: string): Artwork {
  const key = getBook(bookId)?.id ?? bookId;
  const image = motifImages.get(bookMotifs[key] ?? "");
  if (!image) return standardArtwork("book/" + key);
  const title = bookCaptions[key];
  return title ? { ...image, title } : image;
}

export function bookThumbnail(bookId: string): Artwork {
  const full = bookBackground(bookId);
  const thumbnail = classicImageFiles[full.id]?.thumbnail;
  return thumbnail ? { ...full, ...thumbnail, focus: thumbnailFocus(full.id, full) } : full;
}

export function chapterGallery(edition: EditionId, bookId: string, chapter?: number) {
  const book = bookBackground(bookId);
  const passages = chapter === undefined ? [] : [...chapterArtwork(edition, bookId, chapter)];
  const figures: { image: Artwork; isBook: boolean; passage?: PassageIllustration }[] = passages
    .sort((a, b) => a.start - b.start)
    .map(passage => ({ image: passage, isBook: passage.id === book.id, passage }));
  if (!figures.some(figure => figure.isBook)) figures.push({ image: book, isBook: true });
  return figures;
}

export function artworkForReading(ref: VerseRef, endVerse: number, edition: EditionId = "luther"): Artwork {
  if (ref.verse === endVerse) {
    const exact = artworkFor(ref, edition);
    if (exact) return exact;
  }
  const bookId = edition === "luther" ? (getBook(ref.bookId)?.id ?? ref.bookId) : ref.bookId;
  const illustrations = chapterArtwork(edition, bookId, ref.chapter);
  // Prefer one scene containing the entire reading, then the best represented part of a longer reading.
  let best: PassageIllustration | undefined;
  let bestCoverage = 0;
  for (const image of illustrations) {
    const first = Math.max(image.start, ref.verse);
    const last = Math.min(image.end, endVerse);
    if (first > last) continue;
    const coverage = last - first + 1;
    if (coverage > bestCoverage || (coverage === bestCoverage && best && image.end - image.start < best.end - best.start)) {
      best = image;
      bestCoverage = coverage;
    }
  }
  if (best) return best;
  const sections = sectionImages.get([edition, bookId, ref.chapter].join("/"));
  const scene = sections?.find(image => image.start <= ref.verse && image.end >= endVerse);
  if (scene) return scene;
  if (edition === "luther") {
    const range = ref.verse === endVerse ? ref.verse : ref.verse + "-" + endVerse;
    const related = motifImages.get(readingMotifs[[bookId, ref.chapter, range].join(".")] ?? "");
    if (related) return related;
  }
  return bookBackground(bookId);
}

export function todayArtwork(contentId: string, ref?: VerseRef, edition: EditionId = "luther", endVerse?: number): Artwork {
  if (ref) return artworkForReading(ref, endVerse ?? ref.verse, edition);
  return sourceImages.get(contentId) ?? standardArtwork(contentId);
}
