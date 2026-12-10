import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { AppState, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ClassicIcon } from "../components/ClassicIcon";
import { ClassicArtwork } from "../components/ClassicArtwork";
import { ReminderChoices } from "../components/ReminderChoices";
import { artworkForReading } from "../data/classicArtwork";
import { getVerse } from "../data/bible";
import { devotions } from "../data/devotions";
import {
  addEntry,
  forgetEntry,
  journalGroups,
  localDay,
  toggleJournalGroup,
  useJournal,
  type JournalGroup,
} from "../lib/journal";
import { classicTheme, useColors } from "../theme";

const sections = {
  days: "30 Tage",
  badges: "Abzeichen",
  lesson: "Lektionen",
  quiz: "Quiz",
  devotion: "Andachten",
  reminders: "Erinnerungen",
} as const;
type Section = keyof typeof sections;
const titles = {
  days: "Meine letzten 30 Tage",
  badges: "Meine Abzeichen",
  lesson: "Psalm 23 entdecken",
  quiz: "Wie gut kennst du Psalm 23?",
  devotion: "Meine Andacht",
  reminders: "Meine Erinnerungen",
};
const lessons = ["Was tut der Hirte?", "Zwei Verben, ein Bild", "Den nächsten Schritt sehen"];
const questions = [
  {
    text: "Welches Bild verwendet der Psalm zu Beginn?",
    options: ["Ein Hirte", "Ein Fischer", "Ein Gärtner"],
    answer: 0,
    verse: 1,
    why: "Der Beter spricht von Gott als seinem Hirten.",
  },
  {
    text: "Wohin führt der Hirte im zweiten Vers?",
    options: ["Auf einen Berg", "Zum frischen Wasser", "In einen Weinberg"],
    answer: 1,
    verse: 2,
    why: "Der zweite Vers nennt die grüne Aue und frisches Wasser.",
  },
  {
    text: "Was wird im dritten Vers erquickt?",
    options: ["Das Land", "Die Herde", "Die Seele"],
    answer: 2,
    verse: 3,
    why: "Der Psalm spricht hier von der Seele.",
  },
];
const ref = (verse: number) => ({ bookId: "psa", chapter: 23, verse });
const psalm = (verse: number) => getVerse(ref(verse))!.text;
const art = artworkForReading(ref(1), 1);
const fullDate = (d: Date) =>
  d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
function localDates(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return Array.from({ length: 30 }, (_, i) => new Date(y, m - 1, d - 29 + i, 12));
}
function dayNumber(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
}
function isSection(s: unknown): s is Section {
  return typeof s === "string" && Object.hasOwn(sections, s);
}

export default function MyJourney() {
  const { bereich } = useLocalSearchParams<{ bereich?: string }>();
  const section = isSection(bereich) ? bereich : "days";
  const c = useColors(),
    { entries, paused, awards } = useJournal();
  const [today, setToday] = useState(localDay),
    [selected, selectDay] = useState(today);
  useEffect(() => {
    const refresh = () => {
      const next = localDay();
      setToday(next);
      setTodaySelection(next);
    };
    function setTodaySelection(next: string) {
      if (next !== today) selectDay(next);
    }
    const timer = setInterval(refresh, 60000),
      sub = AppState.addEventListener("change", refresh);
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [today]);
  const dates = useMemo(() => localDates(today), [today]);
  const active = new Set(entries.map((e) => e.day));
  const history = Array.from(active)
    .map(dayNumber)
    .sort((a, b) => a - b);
  let run = 0,
    best = 0,
    weekDate = "";
  history.forEach((v, i) => {
    run = i && v === history[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(run, best);
    if (run === 7 && !weekDate) weekDate = new Date(v * 86400000).toISOString().slice(0, 10);
  });
  const current = (history.at(-1) ?? 0) >= dayNumber(today) - 1 ? run : 0;
  const [note, write] = useState(""),
    [message, notify] = useState(""),
    [busy, working] = useState(false);
  const [step, advance] = useState<number | null>(null),
    [q, nextQ] = useState(0),
    [choice, answer] = useState<number | null>(null),
    [score, setScore] = useState(0);
  const [badge, chooseBadge] = useState(0);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem("psalm23-lesson-step")
      .then((v) => {
        if (live) advance(Math.max(0, Math.min(3, Number(v) || 0)));
      })
      .catch(() => {
        if (live) advance(0);
      });
    return () => {
      live = false;
    };
  }, []);
  const devotion = devotions[dates[29].getDay()];
  const selectedDate = dates.find((d) => localDay(d) === selected) ?? dates[29];
  const badges = [
    {
      name: "Ein Vers für heute",
      condition: "Eine Bibelstelle lesen.",
      day: awards.reading ?? entries.find((e) => e.kind === "reading")?.day,
    },
    {
      name: "Ein Gedanke bleibt",
      condition: "Eine eigene Notiz speichern.",
      day: awards.note ?? entries.find((e) => e.kind === "note")?.day,
    },
    {
      name: "Nachgefragt",
      condition: "Eine Antwort im Bibelchat erhalten.",
      day: awards.chat ?? entries.find((e) => e.kind === "chat")?.day,
    },
    {
      name: "Eine Woche im Wort",
      condition: "Sieben Tage hintereinander aktiv sein.",
      day: awards.week ?? weekDate,
    },
    {
      name: "Psalm für Psalm",
      condition: "Eine Lektion abschließen.",
      day: awards.lesson ?? entries.find((e) => e.kind === "lesson")?.day,
    },
    {
      name: "Mit Rätseln lernen",
      condition: "Ein Quiz abschließen.",
      day: awards.quiz ?? entries.find((e) => e.kind === "quiz")?.day,
    },
  ];
  const btn = (label: string, onPress: () => void, marked = false) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      disabled={busy}
      onPress={onPress}
      style={{
        paddingHorizontal: 13,
        minHeight: 44,
        justifyContent: "center",
        borderRadius: 10,
        backgroundColor: marked ? c.primary : c.surface,
        borderWidth: 1,
        borderColor: c.border,
      }}
    >
      <Text style={{ color: marked ? c.light : c.primary, fontWeight: "600" }}>{label}</Text>
    </Pressable>
  );
  const body = (text: string) => <Text style={{ color: c.text, fontSize: 17, lineHeight: 25 }}>{text}</Text>;
  const heading = (text: string) => (
    <Text
      accessibilityRole="header"
      style={{ color: c.primary, fontSize: 24, fontFamily: classicTheme.serif }}
    >
      {text}
    </Text>
  );
  const small = (text: string) => <Text style={{ color: c.textMuted, fontSize: 14 }}>{text}</Text>;
  const block = (children: React.ReactNode) => (
    <View style={{ backgroundColor: c.paper, padding: 16, borderRadius: 17, gap: 11 }}>{children}</View>
  );
  const row = { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: 6 };
  async function save(fn: () => Promise<void>) {
    if (busy) return;
    working(true);
    notify("");
    try {
      await fn();
    } catch {
      notify("Das Speichern ist fehlgeschlagen. Bitte versuche es erneut.");
    } finally {
      working(false);
    }
  }
  const move = (value: number) =>
    save(async () => {
      if (value === 3) await addEntry("lesson", "psalm23", "Lektion · Psalm 23 entdecken");
      await AsyncStorage.setItem("psalm23-lesson-step", String(value));
      advance(value);
    });
  function noteForm(reference?: string) {
    return (
      <>
        <TextInput
          multiline
          accessibilityLabel="Journalnotiz"
          placeholder="Mein Gedanke …"
          value={note}
          onChangeText={write}
          placeholderTextColor={c.textMuted}
          style={{
            padding: 12,
            minHeight: 70,
            color: c.text,
            borderColor: c.border,
            borderWidth: 1,
            borderRadius: 9,
          }}
        />
        {btn("Notiz speichern", () => {
          const value = note.trim();
          if (!value) {
            notify("Schreibe zuerst einen Gedanken auf.");
            return;
          }
          void save(async () => {
            await addEntry(
              "note",
              String(Date.now()),
              reference ? "Notiz zu " + reference : "Meine Notiz",
              value,
            );
            write("");
            selectDay(today);
            notify("Im heutigen Journal gespeichert.");
          });
        })}
      </>
    );
  }
  function go(s: Section) {
    notify("");
    router.setParams({ bereich: s });
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 18, gap: 14, maxWidth: 730, width: "100%", alignSelf: "center" }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/bookmarks"))}
          style={{ minHeight: 44, justifyContent: "center" }}
        >
          <Text style={{ color: c.primary }}>‹ Sammlung</Text>
        </Pressable>
        {small("MEIN WEG")}
        <Text
          accessibilityRole="header"
          style={{ color: c.primary, fontSize: 36, fontFamily: classicTheme.serif }}
        >
          {titles[section]}
        </Text>
        <View style={row}>
          {(Object.keys(sections) as Section[]).map((k) => btn(sections[k], () => go(k), section === k))}
        </View>
        {section === "days" && (
          <>
            {block(
              <>
                {heading(
                  dates[0].toLocaleDateString("de-DE", { day: "numeric", month: "short" }) +
                    " – " +
                    dates[29].toLocaleDateString("de-DE", { day: "numeric", month: "short" }),
                )}
                <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                  {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((d) => (
                    <Text key={d} style={{ width: "14.285%", textAlign: "center", color: c.textMuted }}>
                      {d}
                    </Text>
                  ))}
                  {Array.from({ length: (dates[0].getDay() + 6) % 7 }, (_, i) => (
                    <View key={"empty" + i} style={{ width: "14.285%" }} />
                  ))}
                  {dates.map((d) => {
                    const key = localDay(d),
                      filled = active.has(key);
                    return (
                      <Pressable
                        key={key}
                        accessibilityRole="button"
                        accessibilityLabel={
                          fullDate(d) +
                          (filled ? ", aktiv" : ", ohne Eintrag") +
                          (key === today ? ", heute" : "")
                        }
                        accessibilityState={{ selected: key === selected }}
                        onPress={() => selectDay(key)}
                        style={{
                          width: "14.285%",
                          minHeight: 44,
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: 8,
                          backgroundColor: key === selected ? c.sage : "transparent",
                        }}
                      >
                        <View
                          style={{
                            alignItems: "center",
                            justifyContent: "center",
                            width: 32,
                            height: 32,
                            borderWidth: key === today ? 2 : 1,
                            borderColor: key === today ? c.accent : c.primary,
                            borderRadius: 16,
                            backgroundColor: filled ? c.primary : "transparent",
                          }}
                        >
                          <Text style={{ color: filled ? c.light : c.text }}>{d.getDate()}</Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
                {small("Gefüllt · aktiv     Kontur · ohne Eintrag")}
                {body(
                  dates.filter((d) => active.has(localDay(d))).length +
                    " von 30 Tagen aktiv · Aktuelle Serie " +
                    current +
                    " · Beste Serie " +
                    best,
                )}
              </>,
            )}
            {block(
              <>
                {heading(fullDate(selectedDate))}
                {!entries.some((e) => e.day === selected) &&
                  small("Für diesen Tag gibt es noch keinen Eintrag.")}
                {entries
                  .filter((e) => e.day === selected)
                  .slice()
                  .reverse()
                  .map((e) => (
                    <View
                      key={e.id}
                      style={{ flexDirection: "row", alignItems:"center", gap:8, borderTopWidth: 1, borderColor: c.border, paddingVertical: 2 }}
                    >
                      <View style={{flex:1,gap:3,paddingVertical:4}}>
                        {body(e.title)}
                        {e.text && body(e.text)}
                      </View>
                      <Pressable accessibilityRole="button" accessibilityLabel={e.title+" entfernen"} disabled={busy}
                        onPress={()=>void save(()=>forgetEntry(e.id))}
                        style={({pressed})=>({width:44,minHeight:44,alignItems:"center",justifyContent:"center",opacity:pressed?0.55:1})}>
                        <ClassicIcon name="trash" color={c.danger} size={19}/>
                      </Pressable>
                    </View>
                  ))}
              </>,
            )}
            {block(
              <>
                {heading("Gedanke für heute")}
                {noteForm()}
              </>,
            )}
            {block(
              <>
                {heading("Meine Chronik")}
                {small(
                  "Dein Journal bleibt auf diesem Gerät. Bei Chats wird nur die Nutzung vermerkt. Wähle, welche Aktivitäten eingetragen werden.",
                )}
                <View style={row}>
                  {(Object.keys(journalGroups) as JournalGroup[]).map((g) =>
                    btn(
                      journalGroups[g] + (paused.includes(g) ? " · pausiert" : " · aktiv"),
                      () => void save(() => toggleJournalGroup(g)),
                      !paused.includes(g),
                    ),
                  )}
                </View>
              </>,
            )}
          </>
        )}
        {section === "badges" && (
          <>
            {block(
              <>
                {badges.map((b, i) =>
                  btn((b.day ? "✦  " : "◇  ") + b.name, () => chooseBadge(i), badge === i),
                )}
              </>,
            )}
            {block(
              <>
                {heading(badges[badge].name)}
                {body(badges[badge].condition)}
                {small(
                  badges[badge].day
                    ? "Erhalten am " + new Date(badges[badge].day + "T12:00:00").toLocaleDateString("de-DE")
                    : badge === 3
                      ? Math.min(best, 7) + " von 7 Tagen"
                      : "Noch offen",
                )}
              </>,
            )}
          </>
        )}
        {(section === "devotion" || section === "lesson") && (
          <View style={{ height: 155, borderRadius: 15, overflow: "hidden" }}>
            <ClassicArtwork artwork={art} />
          </View>
        )}
        {section === "lesson" &&
          step !== null &&
          block(
            step === 3 ? (
              <>
                {heading("Lektion abgeschlossen")}
                {btn("Zum Quiz", () => go("quiz"), true)}
                {btn("Erneut lesen", () => void move(0))}
              </>
            ) : (
              <>
                {small("Schritt " + (step + 1) + " von 3")}
                {heading(lessons[step])}
                {body(
                  [
                    psalm(1) + " " + psalm(2),
                    "„Weidet“ und „führet“ geben dem Hirtenbild Bewegung. Welches Wort spricht dich heute an?",
                    "Vielleicht fällt dir jemand ein, der dir einmal den Weg zu einer kleinen Erleichterung gezeigt hat.",
                  ][step],
                )}
                {btn("Im Kapitel lesen", () => router.push({ pathname: "/reader", params: ref(1) }))}
                <View style={row}>
                  {step > 0 && btn("Zurück", () => void move(step - 1))}
                  {btn(step === 2 ? "Lektion abschließen" : "Weiter", () => void move(step + 1), true)}
                </View>
              </>
            ),
          )}
        {section === "quiz" &&
          block(
            q === questions.length ? (
              <>
                {heading(score + " von 3 richtig")}
                {btn("Noch einmal üben", () => {
                  nextQ(0);
                  setScore(0);
                  answer(null);
                })}
              </>
            ) : (
              <>
                {small("Frage " + (q + 1) + " von 3")}
                {heading(questions[q].text)}
                {questions[q].options.map((v, i) =>
                  btn(
                    v,
                    () => {
                      if (choice === null) answer(i);
                    },
                    choice === i,
                  ),
                )}
                {choice !== null && (
                  <>
                    {body(
                      (choice === questions[q].answer
                        ? "Richtig. "
                        : "Richtig ist „" + questions[q].options[questions[q].answer] + "“. ") +
                        questions[q].why,
                    )}
                    {btn("Psalm 23," + questions[q].verse + " lesen", () =>
                      router.push({ pathname: "/reader", params: ref(questions[q].verse) }),
                    )}
                    {btn(
                      q === 2 ? "Auswertung ansehen" : "Nächste Frage",
                      () =>
                        void save(async () => {
                          if (q === 2) await addEntry("quiz", "psalm23", "Quiz · Psalm 23");
                          setScore((v) => v + Number(choice === questions[q].answer));
                          answer(null);
                          nextQ(q + 1);
                        }),
                      true,
                    )}
                  </>
                )}
              </>
            ),
          )}
        {section === "devotion" && (
          <>
            {block(
              <>
                {heading(devotion.title)}
                {small("Psalm 23," + devotion.verse + " · Lutherbibel 1912")}
                {body(psalm(devotion.verse))}
                {heading("Ein Gedanke für heute")}
                {body(devotion.thought)}
                {heading("Gebet")}
                {body(devotion.prayer)}
                {btn(
                  entries.some((e) => e.day === today && e.kind === "devotion")
                    ? "Im Journal ansehen"
                    : "Als gelesen merken",
                  () =>
                    void save(async () => {
                      await addEntry("devotion", "psalm23", devotion.title + " · Psalm 23," + devotion.verse);
                      selectDay(today);
                      go("days");
                    }),
                )}
              </>,
            )}
            {block(
              <>
                {heading(devotion.question)}
                {noteForm("Psalm 23," + devotion.verse)}
              </>,
            )}
          </>
        )}
        {section === "reminders" && block(<ReminderChoices />)}
        {!!message && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.primary }}>
            {message}
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
