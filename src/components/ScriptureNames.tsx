import { Link } from "expo-router";
import type { ReactNode } from "react";
import { passageText } from "../data/bible";
import { passageMentions, type FigureMention } from "../data/figureMentions";
import { useColors } from "../theme";
import type { PassageRef } from "../types/bible";

// Place inside Text to retain its font, wrapping, selection and verse numbers.
export function ScriptureNames({ text, mentions, offset = 0, color, onOpen }: {
  text: string; mentions: readonly FigureMention[]; offset?: number; color?: string; onOpen?: () => void;
}) {
  const colors = useColors();
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const [start, end, id] of mentions) {
    if (end <= offset) continue;
    if (start >= offset + text.length) break;
    const from = Math.max(0, start - offset);
    const to = Math.min(text.length, end - offset);
    if (cursor < from) parts.push(text.slice(cursor, from));
    parts.push(<Link key={start} href={{ pathname: "/figuren/[id]", params: { id } }} push accessibilityRole="link"
      accessibilityHint="Öffnet das Dossier dieser Figur."
      onPress={(event) => { event.stopPropagation(); onOpen?.(); }}
      style={{ color: color ?? colors.primary, textDecorationLine: "underline" }}>
      {text.slice(from, to)}
    </Link>);
    cursor = to;
  }
  if (!parts.length) return text;
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

export function PassageNames({ reference }: { reference: PassageRef }) {
  const text = passageText(reference);
  return text === undefined ? null : <ScriptureNames text={text} mentions={passageMentions(reference)} />;
}
