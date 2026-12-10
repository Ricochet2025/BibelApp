import { formatReference, getVerse } from "../data/bible";
import { editions, type EditionId } from "../data/editionNames";
import { editionBooks, sectionText } from "../data/readingEditions";
import type { VerseRef } from "../types/bible";

export type ChatCitation = VerseRef & {
  edition: EditionId;
  text: string;
  label: string;
  section?: number;
  offset?: number;
};

export function checkCitation(value: unknown, edition: EditionId): ChatCitation {
  const invalid = () => new Error("Die Fundstelle stimmt nicht mit der gewählten Bibelausgabe überein.");
  if (!value || typeof value !== "object") throw invalid();
  const data = value as Record<string, unknown>;
  const { bookId, chapter, verse, section, text } = data;
  if ((data.edition ?? "luther") !== edition || data.translation !== editions[edition].title ||
      typeof bookId !== "string" || typeof chapter !== "number" || !Number.isInteger(chapter) || chapter < 1 ||
      typeof verse !== "number" || !Number.isInteger(verse) || verse < 1 || typeof text !== "string" || !text.trim()) throw invalid();
  const ref = { bookId, chapter, verse };
  if (edition === "luther") {
    if (getVerse(ref)?.text !== text) throw invalid();
    return { ...ref, text, edition, label: formatReference(ref) };
  }
  const book = editionBooks(edition).find(b => b.id === bookId);
  if (!book || typeof section !== "number" || !Number.isInteger(section) || book.sections[section] !== "Kapitel " + chapter) throw invalid();
  const passage = sectionText(edition, bookId, section);
  if (!passage || text === "[Kein Verswortlaut in dieser Ausgabe.]") throw invalid();
  for (const match of passage.matchAll(/^([0-9]+)[ \t]+([^\n]+)/gm)) {
    if (Number(match[1]) !== verse || match[2].trim() !== text) continue;
    const separator = passage.lastIndexOf("\n\n", match.index - 1);
    return { ...ref, edition, text, section, offset: separator < 0 ? 0 : separator + 2,
      label: book.name + " " + chapter + "," + verse };
  }
  throw invalid();
}
