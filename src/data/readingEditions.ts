import metadata from "./editions/index.json";
import { books } from "./bible";

import type { EditionId } from "./editionNames";
export { editions, isEdition, type EditionId } from "./editionNames";
export type HistoricalEdition = Exclude<EditionId, "luther">;
export type CatalogBook = { id: string; name: string; sections: string[] };

const catalog: Record<EditionId, CatalogBook[]> = {
  ...metadata,
  luther: books.map((b) => ({ id: b.id, name: b.name,
    sections: Array.from({ length: b.chapterCount }, (_, i) => "Kapitel " + (i + 1)) })),
};
export function editionBooks(id: EditionId) { return catalog[id]; }
// Loading an edition's text is deferred until the first time a chapter is opened.
const texts: Record<HistoricalEdition, () => Record<string, string[]>> = {
  elberfelder1905: () => require("./editions/elberfelder1905.json"),
  schlachter1951: () => require("./editions/schlachter1951.json"),
  menge: () => require("./editions/menge.json"),
  vulgata: () => require("./editions/vulgata.json"),
  septuaginta: () => require("./editions/septuaginta.json"),
};
export function sectionText(edition: HistoricalEdition, id: string, index: number) {
  return texts[edition]()[id]?.[index];
}
export const missingGerman = [
  "Brief des Jeremia", "1. Esdras", "3. Makkabäer", "4. Makkabäer", "Psalm 151", "Vollständige Zusätze zu Ester (Teile 1–5)",
];
