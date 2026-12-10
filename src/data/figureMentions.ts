import { getBook, getVerse } from "./bible";
import type { HistoricalEdition } from "./readingEditions";
import type { PassageRef, VerseRef } from "../types/bible";

// Half-open UTF-16 offsets in the exact text shipped with each edition.
export type FigureMention = readonly [start: number, end: number, figureId: string];
type MentionIndex = Readonly<Record<string, readonly FigureMention[]>>;
const none: readonly FigureMention[] = [];
const byEdition: Record<HistoricalEdition, () => MentionIndex> = {
  elberfelder1905: () => require("./figureMentions/elberfelder1905.json"),
  schlachter1951: () => require("./figureMentions/schlachter1951.json"),
  menge: () => require("./figureMentions/menge.json"),
  vulgata: () => require("./figureMentions/vulgata.json"),
  septuaginta: () => require("./figureMentions/septuaginta.json"),
};

export function sectionMentions(edition: HistoricalEdition, bookId: string, section: number) {
  return byEdition[edition]()[bookId + "." + section] ?? none;
}

export function verseMentions({ bookId, chapter, verse }: VerseRef) {
  const index: MentionIndex = require("./figureMentions/luther.json");
  return index[bookId + "." + chapter + "." + verse] ?? none;
}

export function passageMentions(ref: PassageRef): readonly FigureMention[] {
  const bookId = getBook(ref.bookId)?.id;
  const end = ref.endVerse ?? ref.verse;
  if (!bookId || !Number.isInteger(ref.verse) || !Number.isInteger(end) ||
      ref.verse < 1 || end < ref.verse || !getVerse({ ...ref, verse: end })) return none;
  if (end === ref.verse) return verseMentions({ ...ref, bookId });
  const result: FigureMention[] = [];
  let offset = 0;
  for (let verse = ref.verse; verse <= end; verse++) {
    const position = { bookId, chapter: ref.chapter, verse };
    for (const [start, stop, id] of verseMentions(position)) result.push([offset + start, offset + stop, id]);
    offset += getVerse(position)!.text.length + 1; // passageText joins verses with one space.
  }
  return result;
}
