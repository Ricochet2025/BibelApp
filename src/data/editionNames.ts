import catalog from "./editionCatalog.json";

export const editions = catalog;
export type EditionId = keyof typeof editions;
export function isEdition(value: unknown): value is EditionId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(editions, value);
}
export function preferredEdition(value: unknown): EditionId {
  return isEdition(value) ? value : "luther";
}
export const editionIds = Object.keys(editions) as EditionId[];
