import metadata from "./editions/index.json";
import { books } from "./bible";

export const editions = {
  luther: { title: "Lutherbibel 1912", language: "Deutsch" },
  menge: { title: "Menge-Bibel", language: "Deutsch" },
  vulgata: { title: "Vulgata Clementina", language: "Latein" },
  septuaginta: { title: "Septuaginta · Brenton", language: "Altgriechisch" },
} as const;
export type EditionId = keyof typeof editions;
export type HistoricalEdition = Exclude<EditionId, "luther">;
export type CatalogBook = { id: string; name: string; sections: string[] };

const catalog: Record<EditionId, CatalogBook[]> = {
  ...metadata,
  luther: books.map((b) => ({ id: b.id, name: b.name,
    sections: Array.from({ length: b.chapterCount }, (_, i) => "Kapitel " + (i + 1)) })),
};
export function editionBooks(id: EditionId) { return catalog[id]; }
export function isEdition(value: unknown): value is EditionId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(editions, value);
}

// Loading an edition's text is deferred until the first time a chapter is opened.
const texts: Record<HistoricalEdition, () => Record<string, string[]>> = {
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
