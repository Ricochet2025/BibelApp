import bookOverviews from "../data/bookOverviews.json";
import type { EditionId } from "../data/readingEditions";

type BookOverviewText = { text: string; references: string[] };
const catalog: Readonly<Record<string, BookOverviewText | undefined>> = bookOverviews;

export function getBookOverview(edition: EditionId, bookId: string) {
  return catalog[`${edition}.${bookId}`] ?? catalog[bookId];
}
