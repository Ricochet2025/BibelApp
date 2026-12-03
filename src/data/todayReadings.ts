import type { VerseRef } from "../types/bible";
import { getBook, getVerse } from "./bible";
import catalogue from "./todayReadingCatalog.json";

export type TodayReading = {
  id: string;
  bookId: string;
  chapter: number;
  firstVerse: number;
  lastVerse: number;
  reason: string;
};

function entry([id, reason]: [string, string]): TodayReading {
  const [bookId, chapter, range] = id.split(".");
  const [first, last = first] = range.split("-").map(Number);
  return { id, bookId, chapter: Number(chapter), firstVerse: first, lastVerse: last, reason };
}

export const todayReadings: readonly TodayReading[] = Object.entries(catalogue.readings).map(entry);
const byId = new Map(todayReadings.map((reading) => [reading.id, reading]));

export function findTodayReading(id: string): TodayReading | undefined {
  return byId.get(id);
}

export type TodayVerseDecision = {
  status: "single" | "passage" | "context" | "unreviewed";
  reason: string;
  readings: readonly TodayReading[];
  singleVerseCaution?: string;
};

function verseKeys(reading: TodayReading) {
  const keys: string[] = [];
  for (let verse = reading.firstVerse; verse <= reading.lastVerse; verse++) {
    keys.push(`${reading.bookId}.${reading.chapter}.${verse}`);
  }
  return keys;
}

const atVerse = new Map<string, TodayReading[]>();
for (const reading of todayReadings) {
  for (const key of verseKeys(reading)) {
    const existing = atVerse.get(key);
    if (existing) existing.push(reading);
    else atVerse.set(key, [reading]);
  }
}

const cautions = new Map<string, string>();
for (const example of Object.entries(catalogue.context).map(entry)) {
  for (const key of verseKeys(example)) cautions.set(key, example.reason);
}

/** Refers to the installed Luther 1912 versification; unknown references have no decision. */
export function assessTodayVerse(ref: VerseRef): TodayVerseDecision | undefined {
  const book = getBook(ref.bookId);
  if (!book || !getVerse(ref)) return undefined;
  const key = `${book.id}.${ref.chapter}.${ref.verse}`;
  const readings = atVerse.get(key) ?? [];
  const singleVerseCaution = cautions.get(key);
  const preferred = byId.get(key) ?? readings[0];
  if (preferred) {
    return {
      status: preferred.firstVerse === preferred.lastVerse ? "single" : "passage",
      reason: preferred.reason,
      readings,
      singleVerseCaution,
    };
  }
  if (singleVerseCaution) {
    return { status: "context", reason: singleVerseCaution, readings, singleVerseCaution };
  }
  return {
    status: "unreviewed",
    reason: "Die Redaktion hat diese Stelle noch nicht für die Anzeige auf Heute geprüft.",
    readings,
  };
}
