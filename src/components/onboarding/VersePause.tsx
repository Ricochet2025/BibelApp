import { useEffect, useMemo, useState } from "react";
import { useRouter, type Href } from "expo-router";
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useOnboarding } from "../../context/OnboardingContext";
import { formatReference, passageText } from "../../data/bible";
import { artworkForReading } from "../../data/classicArtwork";
import { editions, preferredEdition, type EditionId } from "../../data/editionNames";
import { editionBooks, sectionText } from "../../data/readingEditions";
import type { PassageRef } from "../../types/bible";
import { classicTheme, createThemedStyles, spacing } from "../../theme";
import { ClassicArtwork } from "../ClassicArtwork";
import { ClassicStep } from "./ClassicStep";

const readings = {
  trust: { bookId: "pro", chapter: 3, verse: 5, endVerse: 6 },
  refuge: { bookId: "psa", chapter: 46, verse: 1 },
  courage: { bookId: "jos", chapter: 1, verse: 9 },
  strength: { bookId: "phi", chapter: 4, verse: 13 },
} satisfies Record<string, PassageRef>;
type Reading = keyof typeof readings;

function readPassage(reading: Reading, edition: EditionId) {
  const lutherRef: PassageRef = readings[reading];
  const luther = () => ({ ref: lutherRef, edition: "luther" as const, text: passageText(lutherRef)! });
  if (edition === "luther") return luther();

  // The choir heading belongs to verse 1 in our Luther, Elberfelder and Schlachter files.
  // The Vulgate and Septuagint number this same psalm 45, and Menge separates the heading.
  let ref = lutherRef;
  if (reading === "refuge" && (edition === "vulgata" || edition === "septuaginta")) {
    ref = { ...ref, chapter: 45, verse: 2 };
  } else if (reading === "refuge" && edition === "menge") {
    ref = { ...ref, verse: 2 };
  }
  const book = editionBooks(edition).find(entry => entry.id === ref.bookId);
  const section = book?.sections.indexOf("Kapitel " + ref.chapter);
  if (section === undefined || section < 0) return luther(); // The Septuagint has no Philippians.
  const source = sectionText(edition, ref.bookId, section);
  if (!source) return luther();

  const lines = source.split("\n");
  const parts: string[] = [];
  for (let verse = ref.verse; verse <= (ref.endVerse ?? ref.verse); verse++) {
    const marker = new RegExp("^" + verse + "[ \\t]+");
    const start = lines.findIndex(line => marker.test(line));
    if (start < 0) return luther();
    parts.push(lines[start].replace(marker, "").trim());
    if (reading === "refuge" && edition === "menge") {
      // Only this reading has an unnumbered second half-line in the Menge edition.
      for (const line of lines.slice(start + 1)) {
        if (/^\d+\s/.test(line)) break;
        if (line.trim()) parts.push(line.trim());
      }
    }
  }
  return { ref, edition, text: parts.join(" ") };
}

function VerseText({ text }: { text: string }) {
  const styles = useStyles();
  const [shown, setShown] = useState(0);
  const [animate, setAnimate] = useState<boolean | null>(null);
  useEffect(() => {
    let mounted = true;
    const complete = () => { if (mounted) setShown(text.length); };
    const motion = AccessibilityInfo.addEventListener("reduceMotionChanged", enabled => { if (enabled) complete(); });
    const reader = AccessibilityInfo.addEventListener("screenReaderChanged", enabled => { if (enabled) complete(); });
    Promise.all([AccessibilityInfo.isReduceMotionEnabled(),
      Platform.OS === "web" ? Promise.resolve(false) : AccessibilityInfo.isScreenReaderEnabled()])
      .then(([reducedMotion, screenReader]) => { if (mounted) setAnimate(!reducedMotion && !screenReader); })
      .catch(() => { if (mounted) setAnimate(false); });
    return () => { mounted = false; motion.remove(); reader.remove(); };
  }, [text]);
  const done = animate === false || shown >= text.length;
  useEffect(() => {
    if (!animate || done) return;
    const timer = setInterval(() => setShown(n => Math.min(n + 2, text.length)), 28);
    return () => clearInterval(timer);
  }, [animate, done, text.length]);
  if (done) return <View style={styles.versePanel}><Text style={styles.verse}>{text}</Text></View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={text}
    accessibilityHint="Vollständigen Vers anzeigen" onPress={() => setShown(text.length)} style={styles.versePanel}>
    <Text style={styles.verse}>{text.slice(0, shown)}<Text style={styles.unrevealed}>{text.slice(shown)}</Text></Text>
  </Pressable>;
}

export function VersePause({ reading, step, next }: { reading: Reading; step: number; next: Href }) {
  const styles = useStyles();
  const router = useRouter();
  const { data } = useOnboarding();
  const selected = preferredEdition(data.translation);
  const { text, edition, ref } = useMemo(() => readPassage(reading, selected), [reading, selected]);
  const artworkRef: PassageRef = readings[reading];
  const art = artworkForReading(artworkRef, artworkRef.endVerse ?? artworkRef.verse);
  return <ClassicStep step={step} title={formatReference(ref)} onNext={() => router.push(next)}>
    <View style={styles.art}><ClassicArtwork artwork={art} /></View>
    <VerseText key={edition} text={text} />
    <Text style={styles.edition}>{editions[edition].title}</Text>
  </ClassicStep>;
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  art: { aspectRatio: 2.35, width: "100%", borderRadius: 16, overflow: "hidden", backgroundColor: colors.paper },
  versePanel: { paddingTop: spacing.lg, paddingBottom: spacing.sm },
  verse: { fontFamily: classicTheme.serif, color: colors.text, fontSize: 26, lineHeight: 36 },
  unrevealed: { color: "transparent" },
  edition: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
}));
