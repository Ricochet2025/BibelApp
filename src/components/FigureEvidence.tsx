import { Link } from "expo-router";
import { Text } from "react-native";
import { getBook, getVerse } from "../data/bible";
import type { FigureExcerpt } from "../data/figurePortraits";
import { editions } from "../data/readingEditions";
import { useFigureStyles } from "./FigureLayout";
import { ScriptureNames } from "./ScriptureNames";

export function DossierExcerpt({ excerpt }: { excerpt: FigureExcerpt }) {
  const styles = useFigureStyles();
  const text = <Text selectable style={styles.intro}>
    <ScriptureNames text={excerpt.text} mentions={excerpt.links ?? []} />
  </Text>;
  if (excerpt.edition) return <>
    {text}
    <Link href={{ pathname: "/ausgabe", params: { edition: excerpt.edition, book: excerpt.bookId, section: excerpt.section } }} push style={styles.link}>
      {excerpt.ref} · {editions[excerpt.edition].title}
    </Link>
  </>;
  const parts = /^(.+) (\d+),(\d+)$/u.exec(excerpt.ref);
  const book = parts && getBook(parts[1]);
  const ref = book && { bookId: book.id, chapter: Number(parts[2]), verse: Number(parts[3]) };
  if (!ref || getVerse(ref)?.text !== excerpt.text) return <Text selectable style={styles.body}>{excerpt.text}</Text>;
  return <>
    {text}
    <Link href={{ pathname: "/reader", params: ref }} push style={styles.link}>
      {excerpt.ref} · Lutherbibel 1912
    </Link>
  </>;
}
