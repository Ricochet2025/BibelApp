import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator, Alert, Pressable, Share, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ClassicArtwork, artworkFor } from "../../components/ClassicArtwork";
import { ClassicIcon } from "../../components/ClassicIcon";
import { PagedPassage } from "../../components/PagedPassage";
import { useReadingFocus } from "../../components/useReadingFocus";
import { useLibrary } from "../../context/LibraryContext";
import { books, formatReference, getBook, getChapter, getVerse, randomVerse } from "../../data/bible";
import { hasAdditionalScriptureInterest, preferredVerseBooks } from "../../data/profileOptions";
import { getOnboardingProfile, getReadingPosition, useProfile } from "../../lib/storage";
import { colors, readingFontSize } from "../../theme";
import type { VerseRef } from "../../types/bible";

const todayKey = "today_content_luther1912_v1";
type TodayItem = ({ kind: "verse"; ref: VerseRef } | { kind: "quote" }) & { pageStarts?: number[] };
type Feed = { items: TodayItem[]; index: number };
const augustine = {
  text: "unruhig ist unser Herz, bis es ruhet in dir.",
  author: "Augustinus",
  source: "Bekenntnisse I, 1 · Übersetzung von Alfred Hofmann, 1914",
};
const sameVerse = (a: VerseRef, b: VerseRef) => a.bookId === b.bookId && a.chapter === b.chapter && a.verse === b.verse;

// The catalog and the archived 1912 text differ at this verse.
const pendingReview: VerseRef = { bookId: "psa", chapter: 119, verse: 105 };

function versePicker(interests: readonly string[]) {
  const preferred = preferredVerseBooks(interests);
  if (!preferred.size || preferred.size === books.length) return randomVerse;
  const chapters = books.filter((b) => preferred.has(b.id)).flatMap((b) =>
    Array.from({ length: b.chapterCount }, (_, i) => ({
      bookId: b.id, chapter: i + 1, count: getChapter(b.id, i + 1)!.verses.length,
    })));
  const total = chapters.reduce((n, ch) => n + ch.count, 0);
  return () => {
    let n = Math.floor(Math.random() * total);
    for (const ch of chapters) {
      if (n < ch.count) return { bookId: ch.bookId, chapter: ch.chapter, verse: n + 1 };
      n -= ch.count;
    }
    throw new Error("Unbekannte Versposition");
  };
}

function pickVerse(draw: () => VerseRef, previous?: TodayItem): TodayItem {
  let ref: VerseRef;
  do { ref = draw(); }
  while (sameVerse(ref, pendingReview) || (previous?.kind === "verse" && sameVerse(ref, previous.ref)));
  return { kind: "verse", ref };
}

function restoreItem(raw: string | null): TodayItem | null {
  if (!raw) return null;
  try {
    const item = JSON.parse(raw);
    if (item?.kind === "quote") return { kind: "quote" };
    if (item?.kind !== "verse" || typeof item.ref?.bookId !== "string" ||
      !Number.isInteger(item.ref.chapter) || !Number.isInteger(item.ref.verse)) return null;
    const book = getBook(item.ref.bookId);
    if (!book) return null;
    const ref = { bookId: book.id, chapter: item.ref.chapter, verse: item.ref.verse };
    const verse = getVerse(ref);
    if (!verse || sameVerse(ref, pendingReview)) return null;
    const validStarts = Array.isArray(item.pageStarts) && item.pageStarts[0] === 0 &&
      item.pageStarts.every((n: number, i: number, list: number[]) =>
        Number.isInteger(n) && n >= 0 && n < verse.text.length && (!i || n > list[i - 1]));
    return { kind: "verse", ref, pageStarts: validStarts ? item.pageStarts : undefined };
  } catch { return null; }
}

export default function TodayScreen() {
  const router = useRouter();
  const { focusedReading, reveal } = useReadingFocus();
  const [feed, setFeed] = useState<Feed | null>(null);
  const profile = useProfile();
  const interests = profile?.scriptureInterests;
  const draw = useMemo(() => versePicker(interests ?? []), [interests]);
  const [position, setPosition] = useState<VerseRef | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getOnboardingProfile().catch(() => null), AsyncStorage.getItem(todayKey).catch(() => null)])
      .then(([savedProfile, raw]) => {
        if (!active) return;
        const initial = restoreItem(raw) ?? pickVerse(versePicker(savedProfile?.scriptureInterests ?? []));
        setFeed({ items: [initial], index: 0 });
      });
    return () => { active = false; };
  }, []);
  useFocusEffect(useCallback(() => {
    let active = true;
    getReadingPosition().then((ref) => {
      if (active) setPosition(ref && getVerse(ref) ? ref : null);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []));
  const item = feed?.items[feed.index];
  useEffect(() => {
    if (item) AsyncStorage.setItem(todayKey, JSON.stringify(item)).catch(() => undefined);
  }, [item]);

  function move(direction: number) {
    setFeed((old) => {
      if (!old) return old;
      if (direction < 0 || old.index + 1 < old.items.length) {
        return { ...old, index: Math.max(0, old.index + direction) };
      }
      const last = old.items[old.index];
      const added: TodayItem = last.kind === "verse" && Math.random() < 0.12
        ? { kind: "quote" } : pickVerse(draw, last);
      const items = [...old.items, added].slice(-30);
      return { items, index: items.length - 1 };
    });
  }
  function changePage(pageStarts: number[]) {
    setFeed((old) => old && ({ ...old, items: old.items.map((entry, i) =>
      i === old.index ? { ...entry, pageStarts } : entry) }));
  }
  function open(ref: VerseRef) {
    router.push({ pathname: "/reader", params: { bookId: ref.bookId, chapter: ref.chapter, verse: ref.verse } });
  }
  return <SafeAreaView edges={["top", "left", "right", ...(focusedReading ? ["bottom" as const] : [])]} style={styles.safe}>
    {item && feed ? <TodayCard key={item.kind === "quote" ? "augustine" : formatReference(item.ref)}
      item={item} size={readingFontSize(profile?.textSize)} canGoBack={feed.index > 0} move={move} changePage={changePage}
      focus={focusedReading} reveal={reveal} position={position} open={open}
      openBooks={() => router.push({ pathname: "/bibliothek", params: hasAdditionalScriptureInterest(interests ?? []) ? { interessen: "1" } : {} })} /> :
      <ActivityIndicator style={styles.loading} color={colors.primary} />}
  </SafeAreaView>;
}

type CardProps = {
  item: TodayItem; size: number; canGoBack: boolean; focus: boolean; position: VerseRef | null;
  move: (direction: number) => void; changePage: (offsets: number[]) => void; reveal: () => void;
  open: (ref: VerseRef) => void; openBooks: () => void;
};

function TodayCard({ item, size, canGoBack, focus, position, move, changePage, reveal, open, openBooks }: CardProps) {
  const { isFavorite, isBookmarked, toggleFavorite, toggleBookmark } = useLibrary();
  const { height, width } = useWindowDimensions();
  const compact = height < 620 || width < 360;
  const gesture = useRef({ x: 0, y: 0 });
  const [fit, setFit] = useState({ start: -1, end: 0 });
  const ref = item.kind === "verse" ? item.ref : undefined;
  const verse = ref && getVerse(ref);
  const art = ref && artworkFor(ref);
  const ink = art ? colors.light : colors.primaryDark;
  const caption = ref ? formatReference(ref) : augustine.author;
  const text = verse?.text ?? augustine.text;
  const edition = verse ? "Lutherbibel 1912" : augustine.source;
  const stored = item.pageStarts ?? [0];
  const starts = stored[stored.length - 1] < text.length ? stored : [0];
  const start = starts[starts.length - 1];
  const ready = fit.start === start && fit.end > start;
  const moreText = ready && fit.end < text.length;
  const hasPages = moreText || starts.length > 1;
  const saveError = () => Alert.alert("Speichern fehlgeschlagen", "Bitte versuche es erneut.");

  function turn(direction: number) {
    reveal();
    if (direction < 0 && starts.length > 1) changePage(starts.slice(0, -1));
    else if (direction > 0 && moreText) changePage([...starts, fit.end]);
    else if (direction < 0 || ready) move(direction);
  }
  return <View style={[styles.page, { paddingHorizontal: compact ? 12 : 18 }]}>
    <View style={[styles.card, { backgroundColor: art ? colors.primaryDark : colors.paper }]}>
      {art && <ClassicArtwork artwork={art} />}
      {art && <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.shade]} />}
      <View style={[styles.top, { paddingTop: compact ? 8 : 13 }]}>
        {!focus && ref && verse && <Pressable accessibilityRole="button"
          accessibilityLabel={isFavorite(ref) ? "Aus Favoriten entfernen" : "Als Favorit merken"}
          accessibilityState={{ selected: isFavorite(ref) }}
          onPress={() => { reveal(); toggleFavorite(ref, verse.text).catch(saveError); }}
          style={[styles.heart, isFavorite(ref) && styles.selected]}>
          <ClassicIcon name="heart" color={isFavorite(ref) ? colors.light : colors.primary} />
        </Pressable>}
      </View>
      <Pressable onPress={reveal} accessibilityRole="button"
        accessibilityLabel={text.slice(start, ready ? fit.end : text.length).trim() + " · " + caption}
        accessibilityHint="Blendet die Bedienung ein."
        onTouchStart={({ nativeEvent }) => {
          const touch = nativeEvent.touches[0];
          if (touch) gesture.current = { x: touch.pageX, y: touch.pageY };
        }}
        onTouchEnd={({ nativeEvent }) => {
          const touch = nativeEvent.changedTouches[0];
          if (!touch) return;
          const dx = touch.pageX - gesture.current.x;
          if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(touch.pageY - gesture.current.y) * 1.6) turn(dx < 0 ? 1 : -1);
        }}
        style={[styles.reading, { paddingHorizontal: compact ? 17 : 24 }]}>
        <PagedPassage text={text} start={start} size={size + (compact ? 5 : 10)}
          color={ink} illustrated={!!art} onFit={(end) => setFit((old) => old.start === start && old.end === end ? old : { start, end })} />
        <Text style={[styles.byline, { color: ink }]} maxFontSizeMultiplier={1.6}>
          <Text style={styles.reference}>{caption}</Text>{ref ? "  ·  " : "\n"}{edition}
        </Text>
      </Pressable>
      {!focus && <View style={[styles.toolbar, { borderTopColor: art ? "#FFFFFF66" : colors.border }]}>
        {ref ? <Pressable accessibilityRole="button" onPress={() => open(ref)} style={styles.readLink}>
          <ClassicIcon name="book" color={ink} size={19} />
          <Text style={[styles.control, { color: ink }]} maxFontSizeMultiplier={1.5}>Im Kapitel lesen</Text>
        </Pressable> : <View style={styles.readLink} />}
        {ref && <Pressable accessibilityRole="button" accessibilityLabel={isBookmarked(ref) ? "Lesezeichen entfernen" : "Lesezeichen setzen"}
          accessibilityState={{ selected: isBookmarked(ref) }}
          onPress={() => { reveal(); toggleBookmark(ref).catch(saveError); }}
          style={[styles.iconButton, isBookmarked(ref) && { backgroundColor: art ? "#FFFFFF40" : colors.sage }]}>
          <ClassicIcon name="bookmark" color={ink} size={20} />
        </Pressable>}
        <Pressable accessibilityRole="button" accessibilityLabel="Text mit Fundstelle teilen" style={styles.iconButton}
          onPress={() => { reveal(); Share.share({ message: `„${text}“\n${caption} · ${edition}` }).catch(() => Alert.alert("Teilen ist hier nicht verfügbar.")); }}>
          <ClassicIcon name="share" color={ink} size={20} />
        </Pressable>
      </View>}
    </View>
    {!focus && <View>
      <View style={styles.navigation}>
        <Pressable accessibilityRole="button" disabled={!canGoBack && starts.length === 1}
          onPress={() => turn(-1)} style={styles.pageButton}>
          <Text maxFontSizeMultiplier={1.4} style={[styles.link, !canGoBack && starts.length === 1 && styles.disabled]}>‹ Zurück</Text>
        </Pressable>
        {hasPages && <Text style={styles.number} maxFontSizeMultiplier={1.4}>Seite {starts.length}</Text>}
        <Pressable accessibilityRole="button" disabled={!ready} onPress={() => turn(1)} style={styles.pageButton}>
          <Text maxFontSizeMultiplier={1.4} style={styles.link}>{moreText ? "Weiter ›" : "Nächster Impuls ›"}</Text>
        </Pressable>
      </View>
      <View style={styles.library}>
        <Pressable accessibilityRole="button" onPress={openBooks} style={styles.libraryButton}>
          <ClassicIcon name="book" color={colors.primary} size={19} />
          <Text maxFontSizeMultiplier={1.5} style={styles.link}>Alle Bücher</Text>
        </Pressable>
        {position && <Pressable accessibilityRole="button" onPress={() => open(position)} style={styles.resume}>
          <Text maxFontSizeMultiplier={1.5} style={styles.link}>Weiterlesen</Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.resumeRef}>{formatReference(position)}</Text>
        </Pressable>}
      </View>
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, minHeight: 0, backgroundColor: colors.background },
  loading: { flex: 1 }, page: { flex: 1, minHeight: 0, paddingVertical: 8, maxWidth: 720, width: "100%", alignSelf: "center" },
  card: { flex: 1, minHeight: 0, borderRadius: 19, overflow: "hidden" },
  shade: { backgroundImage: "linear-gradient(to bottom, transparent 4%, rgba(19,35,23,0.07) 28%, rgba(17,34,23,0.78) 65%, rgba(15,30,20,0.95) 100%)" },
  top: { paddingHorizontal: 13, alignItems: "flex-end", minHeight: 10 },
  heart: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, justifyContent: "center", alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  reading: { flex: 1, minHeight: 0, paddingTop: 6, paddingBottom: 15, touchAction: "pan-y" },
  byline: { fontSize: 13, lineHeight: 19, marginTop: 12 }, reference: { fontWeight: "700" },
  toolbar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, borderTopWidth: StyleSheet.hairlineWidth },
  readLink: { flex: 1, flexDirection: "row", gap: 7, alignItems: "center", paddingVertical: 6, paddingLeft: 6, minHeight: 46 },
  control: { fontSize: 14, fontWeight: "600", flexShrink: 1 },
  iconButton: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  navigation: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 5 },
  pageButton: { minHeight: 44, paddingHorizontal: 3, justifyContent: "center" },
  link: { fontSize: 14, fontWeight: "600", color: colors.primary },
  number: { color: colors.textMuted, fontSize: 13 }, disabled: { opacity: 0.45 },
  library: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  libraryButton: { minHeight: 46, flexDirection: "row", alignItems: "center", gap: 8 },
  resume: { minHeight: 46, justifyContent: "center", alignItems: "flex-end", flexShrink: 1 },
  resumeRef: { fontSize: 12, marginTop: 2, color: colors.textMuted },
});
