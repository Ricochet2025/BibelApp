import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import { addEntry } from "../../lib/journal";
import { router, useFocusEffect, useRouter } from "expo-router";
import { Alert, AppState, PanResponder, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TodayArtwork } from "../../components/TodayArtwork";
import { ClassicIcon } from "../../components/ClassicIcon";
import { PagedPassage } from "../../components/PagedPassage";
import { useReadingFocus } from "../../components/useReadingFocus";
import { useLibrary } from "../../context/LibraryContext";
import { augustine } from "../../data/augustine";
import { formatReference, passageText } from "../../data/bible";
import { passageMentions } from "../../data/figureMentions";
import { preferredVerseBooks } from "../../data/profileOptions";
import { todayPlan } from "../../data/todayCalendar";
import { todayReadings, type TodayReading } from "../../data/todayReadings";
import { useProfile } from "../../lib/storage";
import { captureVerseImage, shareVerseImage } from "../../lib/shareVerseImage";
import { createThemedStyles, readingFontSize, useColors } from "../../theme";
import type { PassageRef } from "../../types/bible";

const firstPage = [0];
const noInterests: readonly string[] = [];

function localDay(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");
}

function sortKey(value: string) {
  let hash = 2166136261;
  for (const char of value) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

// The calendar supplies the day's first reading. Subsequent swipes explore the editorial collection.
function readingSequence(daily: TodayReading, day: string, interests: readonly string[]): (TodayReading | null)[] {
  const preferred = preferredVerseBooks(interests);
  const candidates = todayReadings.filter((r) => r.id !== daily.id).map((reading) => ({
    reading, preferred: preferred.has(reading.bookId), order: sortKey(day + "/" + reading.id),
  }));
  candidates.sort((a, b) => Number(b.preferred) - Number(a.preferred) || a.order - b.order);
  const entries: (TodayReading | null)[] = [daily, ...candidates.map((entry) => entry.reading)];
  entries.splice(3, 0, null); // The next non-biblical source is Augustine's documented quotation.
  return entries;
}

export default function TodayScreen() {
  const router = useRouter();
  const profile = useProfile();
  const { focusedReading, reveal, tabHeight } = useReadingFocus();
  const [session, setSession] = useState(() => ({ date: new Date(), visit: 0 }));
  const returningFromSource = useRef(false);
  const refresh = useCallback((restart: boolean) => {
    setSession((old) => ({ date: new Date(), visit: old.visit + Number(restart) }));
  }, []);
  const day = localDay(session.date);

  useFocusEffect(useCallback(() => {
    refresh(!returningFromSource.current);
    returningFromSource.current = false;
    let wasBackgrounded = false;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") wasBackgrounded = true;
      if (state === "active") {
        refresh(wasBackgrounded);
        wasBackgrounded = false;
      }
    });
    return () => subscription.remove();
  }, [refresh]));

  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timer = setTimeout(() => refresh(false), Math.max(50, midnight.getTime() - now.getTime() + 50));
    return () => clearTimeout(timer);
  }, [day, refresh]);

  const plan = todayPlan(session.date, profile?.calendar);
  const interests = profile?.scriptureInterests ?? noInterests;
  const entries = useMemo(() => readingSequence(plan.reading, day, interests), [day, interests, plan.reading]);
  const openSource = (ref?: PassageRef) => {
    returningFromSource.current = true;
    if (ref) router.push({ pathname: "/reader", params: { ...ref } });
    else router.push("/quelle");
  };
  return <ReadingFeed key={[day, session.visit, profile?.calendar, plan.reading.id, interests.join("/")].join("|")}
    entries={entries} occasion={plan.occasion} size={readingFontSize(profile?.textSize)} focus={focusedReading}
    reveal={reveal} tabHeight={tabHeight} openSource={openSource} onOpenFigure={() => { returningFromSource.current = true; }}
    openBooks={() => { returningFromSource.current = true; router.push({pathname:"/bibliothek",params:{edition:"luther"}}); }} />;
}

type ReadingProps = {
  occasion?: string; size: number; focus: boolean; tabHeight: number;
  reveal: () => void; openSource: (ref?: PassageRef) => void; openBooks: () => void;
  onOpenFigure: () => void;
};

function ReadingFeed({ entries, ...props }: ReadingProps & { entries: (TodayReading | null)[] }) {
  const [index, setIndex] = useState(0);
  const [history, setHistory] = useState<Record<string, number[]>>({});
  const { width, height, fontScale } = useWindowDimensions();
  const reading = entries[index % entries.length];
  const id = reading?.id ?? augustine.id;
  const pageKey = [id, width, height, fontScale, props.size].join("/");
  return <TodayPassage {...props} key={pageKey} reading={reading} canGoBack={index > 0}
    occasion={index % entries.length === 0 ? props.occasion : undefined} starts={history[pageKey] ?? firstPage}
    move={(direction) => setIndex((previous) => Math.max(0, previous + direction))}
    changePage={(starts) => setHistory((previous) => ({ ...previous, [pageKey]: starts }))} />;
}

type PassageProps = ReadingProps & {
  reading: TodayReading | null; starts: number[]; canGoBack: boolean;
  move: (direction: number) => void; changePage: (offsets: number[]) => void;
};

function TodayPassage({ reading, starts, size, canGoBack, focus, tabHeight, occasion,
  move, changePage, reveal, openSource, openBooks, onOpenFigure }: PassageProps) {
  const styles = useStyles();
  const colors = useColors();
  const { isFavorite, isBookmarked, toggleFavorite, toggleBookmark } = useLibrary();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const compact = width < 360 || height < 620;
  // In portrait, the high iPhone sensor housing occupies the center. Only the corner buttons enter this band.
  const hasRoomBesideCutout = Platform.OS === "ios" && !Platform.isPad && height > width &&
    width >= 375 && insets.top >= 54 && insets.left === 0 && insets.right === 0;
  const actionsTop = hasRoomBesideCutout ? Math.max(36, insets.top - 22) : insets.top;
  const gutter = compact ? 19 : 25;
  const [fit, setFit] = useState({ start: -1, end: 0, height: 0 });
  const [screenHeight, setScreenHeight] = useState(height);
  const [sourceHeight, setSourceHeight] = useState(44);
  const picture = useRef<ComponentRef<typeof View>>(null);
  const sharing = useRef(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const ref = useMemo(() => reading ? { bookId: reading.bookId, chapter: reading.chapter, verse: reading.firstVerse,
    ...(reading.lastVerse > reading.firstVerse && { endVerse: reading.lastVerse }) } : undefined, [reading]);
  const mentions = useMemo(() => ref && passageMentions(ref), [ref]);
  const text = ref ? passageText(ref)! : augustine.text;
  const citation = ref ? formatReference(ref) : augustine.work;
  const edition = ref ? "Lutherbibel 1912" : augustine.author;
  const start = starts[starts.length - 1];
  const ready = fit.start === start && fit.end > start;
  const moreText = ready && fit.end < text.length;
  const backAvailable = canGoBack || starts.length > 1;
  useFocusEffect(useCallback(()=>{
    if(!reading || !ready)return;
    const timer=setTimeout(()=>{if(AppState.currentState!=="background")void addEntry("reading","today/"+reading.id,
      citation+" · Lutherbibel 1912").catch(()=>undefined)},2500);
    return ()=>clearTimeout(timer);
  },[reading,ready,citation]));
  const favorite = ref && isFavorite(ref);
  const bookmarked = ref && isBookmarked(ref);
  const saveError = () => Alert.alert("Speichern fehlgeschlagen", "Bitte versuche es erneut.");
  const bottomSpace = tabHeight + (compact ? 5 : 10);
  const textTop = Math.max(12, Math.min(87, Math.round(100 * (screenHeight - bottomSpace - sourceHeight - fit.height) / Math.max(1, screenHeight))));
  const shade = `linear-gradient(to bottom, rgba(20,29,20,0.50) 0%, rgba(20,29,20,0.09) ${Math.max(1, textTop - 22)}%, rgba(17,30,22,0.69) ${textTop}%, rgba(17,30,22,0.91) 100%)`;

  function turn(direction: number) {
    reveal();
    if (direction < 0 && starts.length > 1) changePage(starts.slice(0, -1));
    else if (direction > 0 && moreText) changePage([...starts, fit.end]);
    else if ((direction < 0 && canGoBack) || (direction > 0 && ready)) move(direction);
  }
  const turnRef = useRef(turn);
  useLayoutEffect(() => { turnRef.current = turn; });
  // PanResponder retains its initial callbacks. Read the current page when the gesture ends.
  // eslint-disable-next-line react-hooks/refs
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 15 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderRelease: (_, g) => { if (Math.abs(g.dx) >= 42) turnRef.current(g.dx < 0 ? 1 : -1); },
  }), []);
  useEffect(() => {
    if (!capturing) return;
    let active = true;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(async () => {
        if (!active || !picture.current) return;
        try {
          const uri = await captureVerseImage(picture.current);
          if (!active) return;
          setCapturing(false);
          await shareVerseImage(uri, citation);
        } catch {
          setCapturing(false);
          Alert.alert("Bild konnte nicht geteilt werden", "Bitte versuche es erneut.");
        } finally {
          sharing.current = false;
        }
      });
    });
    return () => { active = false; cancelAnimationFrame(frame); };
  }, [capturing, citation]);

  function share() {
    if (sharing.current || !ready || !imageLoaded) return;
    sharing.current = true;
    setCapturing(true);
  }

  return <View ref={picture} collapsable={false} style={styles.page} testID="today-screen" onLayout={({ nativeEvent }) => setScreenHeight(nativeEvent.layout.height)}>
    <TodayArtwork verse={ref} endVerse={reading?.lastVerse} contentId={reading?.id ?? augustine.id} onLoad={() => setImageLoaded(true)} />
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundImage: shade }]} />
    {focus && <Pressable testID="today-reveal-background" accessible={false} aria-hidden
      style={StyleSheet.absoluteFill} onPress={reveal} />}
    <View pointerEvents="box-none" style={[styles.content, { paddingLeft: insets.left, paddingRight: insets.right,
      paddingTop: actionsTop, paddingBottom: bottomSpace }]}>
      <View pointerEvents={capturing ? "none" : "box-none"} style={[styles.actions, capturing && styles.invisible]}>
        {!focus && <Pressable testID="today-share" accessibilityRole="button" accessibilityLabel="Vers als Bild teilen" disabled={!ready || !imageLoaded}
          style={styles.iconButton} onPress={share}><ClassicIcon name="share" color={colors.imageText} size={21} /></Pressable>}
        {!focus && <Pressable accessibilityRole="link" style={{minHeight:44,justifyContent:"center",paddingHorizontal:6}} onPress={()=>router.push({pathname:"/mein-weg",params:{bereich:"devotion"}})}>
          <Text style={{color:colors.imageText,fontWeight:"600"}}>Andacht</Text></Pressable>}
        <View pointerEvents="none" style={styles.spacer} />
        {!focus && ref && <>
          <Pressable testID="today-favorite" accessibilityRole="button"
            accessibilityLabel={favorite ? "Aus Favoriten entfernen" : "Als Favorit merken"} aria-pressed={favorite} accessibilityState={{ selected: favorite }}
            style={styles.iconButton} onPress={() => { reveal(); toggleFavorite(ref, text).catch(saveError); }}>
            <View style={styles.closer}><ClassicIcon name={favorite ? "heartFilled" : "heart"} color={colors.imageText} size={21} /></View>
          </Pressable>
          <Pressable testID="today-bookmark" accessibilityRole="button"
            accessibilityLabel={bookmarked ? "Lesezeichen entfernen" : "Lesezeichen setzen"} aria-pressed={bookmarked} accessibilityState={{ selected: bookmarked }}
            style={styles.iconButton} onPress={() => { reveal(); toggleBookmark(ref).catch(saveError); }}>
            <ClassicIcon name={bookmarked ? "bookmarkFilled" : "bookmark"} color={colors.imageText} size={21} />
          </Pressable>
        </>}
      </View>
      <View style={styles.reading} {...swipe.panHandlers}>
        <View style={styles.zones}>
          <Pressable testID="today-previous" accessibilityRole="button" accessibilityLabel={starts.length > 1 ? "Vorherige Textseite" : "Vorheriger Impuls"}
            accessibilityState={{ disabled: !focus && !backAvailable }} style={styles.edge} onPress={() => focus ? reveal() : turn(-1)} />
          <Pressable testID="today-passage" accessibilityRole="button" style={styles.center}
            accessibilityLabel={text.slice(start, ready ? fit.end : text.length).trim() + " · " + citation}
            accessibilityHint="Blendet die Bedienung ein. Zum Blättern horizontal wischen oder an den Bildrand tippen."
            accessibilityActions={[{ name: "increment", label: "Vorwärts blättern" }, { name: "decrement", label: "Rückwärts blättern" }]}
            onAccessibilityAction={({ nativeEvent }) => turn(nativeEvent.actionName === "increment" ? 1 : -1)} onPress={reveal} />
          <Pressable testID="today-next" accessibilityRole="button" accessibilityLabel={moreText ? "Nächste Textseite" : "Nächster Impuls"}
            accessibilityState={{ disabled: !focus && !ready }} style={styles.edge} onPress={() => focus ? reveal() : turn(1)} />
        </View>
        <View aria-hidden={!mentions?.length} pointerEvents={mentions?.length ? "box-none" : "none"}
          style={[styles.typeset, { paddingHorizontal: gutter }]}>
          <View pointerEvents="none" style={{ flex: compact ? 0.3 : 0.65 }} />
          <View pointerEvents="box-none" style={styles.textArea}>
            <PagedPassage text={text} start={start} size={size + (compact ? 5 : 10)} color={colors.imageText} illustrated
              mentions={capturing ? undefined : mentions} onOpenFigure={onOpenFigure}
              onTextPress={mentions?.length ? ({ nativeEvent }) => {
                const fraction = (nativeEvent.pageX - insets.left) / (width - insets.left - insets.right);
                if (focus) reveal();
                else if (fraction < 1 / 3.25) turn(-1);
                else if (fraction > 2.25 / 3.25) turn(1);
                else reveal();
              } : undefined}
              onFit={(end, visibleHeight = 0) => setFit((old) => old.start === start && old.end === end &&
                old.height === visibleHeight ? old : { start, end, height: visibleHeight })} />
          </View>
        </View>
      </View>
      <View testID="today-sources" style={{ paddingHorizontal: gutter }}
        onLayout={({ nativeEvent }) => setSourceHeight(nativeEvent.layout.height)}>
        {occasion && <Text style={styles.occasion}>{occasion}</Text>}
        <View style={styles.sources}>
          <View style={styles.links}>
            <Pressable testID="today-source" accessibilityRole="link" accessibilityHint={ref ? "Öffnet diese Lesung im Kapitel." : "Öffnet die Quelle des Zitats."}
              style={styles.sourceButton} onPress={() => { reveal(); openSource(ref); }}>
              <Text style={[styles.sourceText, capturing && styles.plainSource]} maxFontSizeMultiplier={1.6}>{citation}</Text>
            </Pressable>
            <Text aria-hidden style={styles.dot}>·</Text>
            {ref ? <Pressable testID="today-edition" accessibilityRole="link" accessibilityHint="Öffnet die Bücher dieser Ausgabe."
              style={styles.sourceButton} onPress={() => { reveal(); openBooks(); }}>
              <Text style={[styles.sourceText, capturing && styles.plainSource]} maxFontSizeMultiplier={1.6}>{edition}</Text>
            </Pressable> : <Text style={styles.author} maxFontSizeMultiplier={1.6}>{edition}</Text>}
          </View>
          <View style={[styles.pageNumber, capturing && styles.invisible]}>
            {!focus && (moreText || starts.length > 1) && <Text style={styles.pageText} accessibilityLabel={"Textseite " + starts.length}>
              {starts.length}{moreText ? " ›" : ""}
            </Text>}
          </View>
        </View>
      </View>
    </View>
  </View>;
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  invisible: { opacity: 0 }, plainSource: { textDecorationLine: "none" },
  page: { flex: 1, minHeight: 0, backgroundColor: colors.imageBackground }, content: { flex: 1, minHeight: 0 },
  actions: { paddingHorizontal: 8, flexDirection: "row", alignItems: "center", height: 48 },
  spacer: { flex: 1 }, iconButton: { width: 48, height: 48, alignItems: "center", justifyContent: "flex-start", paddingTop: 10 },
  closer: { transform: [{ translateX: 4 }] },
  reading: { flex: 1, minHeight: 0, touchAction: "pan-y" }, typeset: { ...StyleSheet.absoluteFill, flexDirection: "column" },
  textArea: { flex: 1, minHeight: 0 }, zones: { flexDirection: "row", flex: 1 }, edge: { flex: 1 }, center: { flex: 1.25 },
  sources: { flexDirection: "row", alignItems: "center" }, links: { flex: 1, flexDirection: "row", alignItems: "center", flexWrap: "wrap", columnGap: 7 },
  sourceButton: { minHeight: 44, justifyContent: "center", maxWidth: "100%" },
  sourceText: { color: colors.imageText, fontWeight: "500", fontSize: 14, textDecorationLine: "underline" }, author: { color: colors.imageText, fontSize: 14 },
  occasion: { color: colors.imageText, fontSize: 13, fontWeight: "600", marginTop: 6 }, dot: { color: colors.imageText, fontSize: 14 },
  pageNumber: { minWidth: 26, alignItems: "flex-end" }, pageText: { color: colors.imageText, fontSize: 13 },
}));
