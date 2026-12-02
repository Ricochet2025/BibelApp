import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator, Alert, PanResponder, Pressable, Share, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TodayArtwork } from "../../components/TodayArtwork";
import { augustine } from "../../data/augustine";
import { ClassicIcon } from "../../components/ClassicIcon";
import { PagedPassage } from "../../components/PagedPassage";
import { useReadingFocus } from "../../components/useReadingFocus";
import { useLibrary } from "../../context/LibraryContext";
import { books, formatReference, getBook, getChapter, getVerse, randomVerse } from "../../data/bible";
import { preferredVerseBooks } from "../../data/profileOptions";
import { getOnboardingProfile, useProfile } from "../../lib/storage";
import { colors, readingFontSize } from "../../theme";
import type { VerseRef } from "../../types/bible";

const todayKey = "today_content_luther1912_v1";
type TodayItem = ({ kind: "verse"; ref: VerseRef } | { kind: "quote" }) & { pageStarts?: number[] };
type Feed = { items: TodayItem[]; index: number };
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
  if (!item || !feed) return <ActivityIndicator style={styles.loading} color={colors.primary} />;
  return <TodayPassage key={item.kind === "quote" ? augustine.id : formatReference(item.ref)}
    item={item} size={readingFontSize(profile?.textSize)} canGoBack={feed.index > 0} move={move} changePage={changePage}
    focus={focusedReading} reveal={reveal} open={open} openBooks={() => router.push("/bibliothek")}
    openQuote={() => router.push("/quelle")} />;
}

type PassageProps = {
  item: TodayItem; size: number; canGoBack: boolean; focus: boolean;
  move: (direction: number) => void; changePage: (offsets: number[]) => void; reveal: () => void;
  open: (ref: VerseRef) => void; openBooks: () => void; openQuote: () => void;
};

function TodayPassage({ item, size, canGoBack, focus, move, changePage, reveal, open, openBooks, openQuote }: PassageProps) {
  const { isFavorite, isBookmarked, toggleFavorite, toggleBookmark } = useLibrary();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const compact = width < 360 || height < 620;
  const [fit, setFit] = useState({ start: -1, end: 0 });
  const ref = item.kind === "verse" ? item.ref : undefined;
  const verse = ref && getVerse(ref);
  const text = verse?.text ?? augustine.text;
  const contentId = ref ? ["luther1912", ref.bookId, ref.chapter, ref.verse].join("/") : augustine.id;
  const citation = ref ? formatReference(ref) : augustine.work;
  const edition = ref ? "Lutherbibel 1912" : augustine.author;
  const stored = item.pageStarts ?? [0];
  const starts = stored[stored.length - 1] < text.length ? stored : [0];
  const start = starts[starts.length - 1];
  const ready = fit.start === start && fit.end > start;
  const moreText = ready && fit.end < text.length;
  const backAvailable = canGoBack || starts.length > 1;
  const favorite = ref ? isFavorite(ref) : false;
  const bookmarked = ref ? isBookmarked(ref) : false;
  const saveError = () => Alert.alert("Speichern fehlgeschlagen", "Bitte versuche es erneut.");

  function turn(direction: number) {
    reveal();
    if (direction < 0 && starts.length > 1) changePage(starts.slice(0, -1));
    else if (direction > 0 && moreText) changePage([...starts, fit.end]);
    else if ((direction < 0 && canGoBack) || (direction > 0 && ready)) move(direction);
  }
  // Capture an intentional horizontal drag before an edge tap can also fire.
  const turnRef = useRef(turn);
  useLayoutEffect(() => { turnRef.current = turn; });
  // PanResponder stores these callbacks; it only reads turnRef when a gesture ends.
  // eslint-disable-next-line react-hooks/refs
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 15 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderRelease: (_, g) => { if (Math.abs(g.dx) >= 42) turnRef.current(g.dx < 0 ? 1 : -1); },
  }), []);
  function share() {
    reveal();
    const source = ref ? citation + " · " + edition : augustine.author + ", " + augustine.work + " · " + augustine.edition;
    Share.share({ message: "„" + text + "“\n" + source }).catch(() => Alert.alert("Teilen ist hier nicht verfügbar."));
  }
  const gutter = compact ? 19 : 25;
  return <View style={styles.page}>
    <TodayArtwork verse={ref} contentId={contentId} />
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.shade]} />
    <View pointerEvents="box-none" style={[styles.content, { paddingLeft: insets.left, paddingRight: insets.right,
      paddingTop: Math.max(5, insets.top), paddingBottom: (focus ? insets.bottom : 0) + (compact ? 8 : 15) }]}>
      <View style={styles.actions}>
        {!focus && <Pressable testID="today-share" accessibilityRole="button" accessibilityLabel="Text mit Fundstelle teilen"
          style={styles.iconButton} onPress={share}><ClassicIcon name="share" color={ink} size={21} /></Pressable>}
        <View style={styles.spacer} />
        {!focus && ref && verse && <>
          <Pressable testID="today-favorite" accessibilityRole="button"
            accessibilityLabel={favorite ? "Aus Favoriten entfernen" : "Als Favorit merken"} accessibilityState={{ selected: favorite }}
            style={styles.iconButton} onPress={() => { reveal(); toggleFavorite(ref, verse.text).catch(saveError); }}>
            <View style={styles.closer}><ClassicIcon name={favorite ? "heartFilled" : "heart"} color={ink} size={21} /></View>
          </Pressable>
          <Pressable testID="today-bookmark" accessibilityRole="button"
            accessibilityLabel={bookmarked ? "Lesezeichen entfernen" : "Lesezeichen setzen"} accessibilityState={{ selected: bookmarked }}
            style={styles.iconButton} onPress={() => { reveal(); toggleBookmark(ref).catch(saveError); }}>
            <ClassicIcon name={bookmarked ? "bookmarkFilled" : "bookmark"} color={ink} size={21} />
          </Pressable>
        </>}
      </View>
      <View style={styles.reading} {...swipe.panHandlers}>
        <View aria-hidden pointerEvents="none" style={[styles.typeset, { paddingHorizontal: gutter }]}>
          <View style={{ flex: compact ? 0.6 : 1 }} />
          <View style={styles.textArea}>
            <PagedPassage text={text} start={start} size={size + (compact ? 5 : 10)} color={ink} illustrated
              onFit={(end) => setFit((old) => old.start === start && old.end === end ? old : { start, end })} />
          </View>
        </View>
        <View style={styles.zones}>
          <Pressable testID="today-previous" accessibilityRole="button" accessibilityLabel={starts.length > 1 ? "Vorherige Textseite" : "Vorheriger Impuls"}
            accessibilityState={{ disabled: !backAvailable }} style={styles.edge} onPress={() => turn(-1)} />
          <Pressable testID="today-passage" accessibilityRole="button" style={styles.center}
            accessibilityLabel={text.slice(start, ready ? fit.end : text.length).trim() + " · " + citation}
            accessibilityHint="Blendet die Bedienung ein. Zum Blättern horizontal wischen oder an den Bildrand tippen."
            accessibilityActions={[{ name: "increment", label: "Vorwärts blättern" }, { name: "decrement", label: "Rückwärts blättern" }]}
            onAccessibilityAction={({ nativeEvent }) => turn(nativeEvent.actionName === "increment" ? 1 : -1)} onPress={reveal} />
          <Pressable testID="today-next" accessibilityRole="button" accessibilityLabel={moreText ? "Nächste Textseite" : "Nächster Impuls"}
            accessibilityState={{ disabled: !ready }} style={styles.edge} onPress={() => turn(1)} />
        </View>
      </View>
      <View style={[styles.sources, { paddingHorizontal: gutter }]}>
        <Pressable testID="today-source" accessibilityRole="link" accessibilityHint={ref ? "Öffnet den Vers im Kapitel." : "Öffnet die Quelle des Zitats."}
          style={styles.sourceButton} onPress={() => { reveal(); if (ref) open(ref); else openQuote(); }}>
          <Text style={styles.sourceText} maxFontSizeMultiplier={1.6}>{citation}</Text>
        </Pressable>
        <Text aria-hidden style={styles.dot}>·</Text>
        {ref ? <Pressable testID="today-edition" accessibilityRole="link" accessibilityHint="Öffnet die Bücher dieser Ausgabe."
          style={styles.sourceButton} onPress={() => { reveal(); openBooks(); }}>
          <Text style={styles.sourceText} maxFontSizeMultiplier={1.6}>{edition}</Text>
        </Pressable> : <Text style={styles.author} maxFontSizeMultiplier={1.6}>{edition}</Text>}
        {(moreText || starts.length > 1) && <Text style={styles.pageNumber} accessibilityLabel={"Textseite " + starts.length}>
          {starts.length}{moreText ? " ›" : ""}
        </Text>}
      </View>
    </View>
  </View>;
}

const ink = "#FFFAEF";
const styles = StyleSheet.create({
  loading: { flex: 1 }, page: { flex: 1, minHeight: 0, backgroundColor: colors.primaryDark }, content: { flex: 1, minHeight: 0 },
  shade: { backgroundImage: "linear-gradient(to bottom, rgba(20,29,20,0.44) 0%, rgba(20,29,20,0.23) 12%, rgba(20,29,20,0.04) 31%, rgba(17,30,22,0.44) 49%, rgba(17,30,22,0.85) 76%, rgba(17,30,22,0.92) 100%)" },
  actions: { paddingHorizontal: 9, flexDirection: "row", alignItems: "center", height: 44 },
  spacer: { flex: 1 }, iconButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  closer: { transform: [{ translateX: 4 }] },
  reading: { flex: 1, minHeight: 0, touchAction: "pan-y" }, typeset: { ...StyleSheet.absoluteFill, flexDirection: "column" },
  textArea: { flex: 1, minHeight: 0 }, zones: { flex: 1, flexDirection: "row" }, edge: { flex: 1 }, center: { flex: 1.25 },
  sources: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", columnGap: 7 }, sourceButton: { minHeight: 44, justifyContent: "center" },
  sourceText: { color: ink, fontWeight: "500", fontSize: 14, textDecorationLine: "underline" }, author: { color: ink, fontSize: 14 },
  dot: { color: ink, fontSize: 14 }, pageNumber: { color: ink, marginLeft: "auto", fontSize: 13 },
});
