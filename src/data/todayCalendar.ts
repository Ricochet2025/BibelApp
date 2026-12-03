import { defaultCalendar, type CalendarPreference } from "./calendarOptions";
import { findTodayReading, todayReadings, type TodayReading } from "./todayReadings";

export type { CalendarPreference } from "./calendarOptions";
export type TodayPlan = { reading: TodayReading; occasion?: string };

type ChurchCalendar = Exclude<CalendarPreference, "none">;
type Occasion = readonly [label: string, readingId: string];
type DayEntry = readonly [offset: number, label: string, readingId: string];
type YearPlan = Map<number, Occasion>;

const millisecondsPerDay = 86_400_000;

function civilDay(year: number, month: number, day: number): number {
  const civil = new Date(0);
  civil.setUTCFullYear(year, month - 1, day);
  return civil.getTime() / millisecondsPerDay;
}

// After February of each non-leap Gregorian century the distance grows by another day.
function julianDay(year: number, month: number, day: number): number {
  const alignedYear = month < 3 ? year - 1 : year;
  const offset = Math.floor(alignedYear / 100) - Math.floor(alignedYear / 400) - 2;
  return civilDay(year, month, day) + offset;
}

function weekday(day: number) {
  return new Date(day * millisecondsPerDay).getUTCDay();
}

function easterSunday(year: number, calendar: ChurchCalendar): number {
  const lunarCycle = year % 19;
  if (calendar === "orthodox") {
    const moon = (19 * lunarCycle + 15) % 30;
    const weekdayShift = (2 * (year % 4) + 4 * (year % 7) - moon + 34) % 7;
    const monthAndDay = moon + weekdayShift + 114;
    return julianDay(year, Math.floor(monthAndDay / 31), monthAndDay % 31 + 1);
  }

  // Gregorian computus (Meeus/Jones/Butcher). The epact includes the century corrections.
  const century = Math.floor(year / 100);
  const yearInCentury = year % 100;
  const moonCorrection = Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3);
  const epact = (19 * lunarCycle + century - Math.floor(century / 4) - moonCorrection + 15) % 30;
  const weekdayShift = (32 + 2 * (century % 4) + 2 * Math.floor(yearInCentury / 4) - epact - yearInCentury % 4) % 7;
  const lateMoon = Math.floor((lunarCycle + 11 * epact + 22 * weekdayShift) / 451);
  const monthAndDay = epact + weekdayShift - 7 * lateMoon + 114;
  return civilDay(year, Math.floor(monthAndDay / 31), monthAndDay % 31 + 1);
}

const advent: readonly DayEntry[] = [
  [0, "1. Advent", "zec.9.9"], [3, "Adventszeit", "isa.11.1-2"],
  [7, "2. Advent", "isa.40.3"], [10, "Adventszeit", "isa.40.9"],
  [14, "3. Advent", "isa.35.1-2"], [17, "Adventszeit", "luk.1.46-47"],
  [21, "4. Advent", "luk.1.30-33"],
];

const nativityFast: readonly DayEntry[] = [
  [-40, "Beginn der Weihnachtsfastenzeit", "isa.11.1-2"], [-33, "Weihnachtsfastenzeit", "isa.40.3"],
  [-26, "Weihnachtsfastenzeit", "isa.35.1-2"], [-19, "Weihnachtsfastenzeit", "mic.5.2"],
  [-12, "Weihnachtsfastenzeit", "luk.1.30-33"], [-5, "Weihnachtsfastenzeit", "luk.1.46-47"],
];

const passionSundays: readonly string[] = [
  "psa.51.12", "isa.58.6-7", "mat.6.21", "joh.12.24", "psa.130.1-2",
];

const easterSeason: readonly DayEntry[] = [
  [-7, "Palmsonntag", "mat.21.8-9"], [-4, "Mittwoch der Karwoche", "mic.6.8"],
  [0, "Ostersonntag", "mat.28.5-6"], [1, "Ostermontag", "luk.24.28-32"],
  [7, "Osterzeit", "1pe.1.3-4"], [14, "Osterzeit", "joh.14.27"],
  [21, "Osterzeit", "1co.15.20"], [28, "Osterzeit", "rom.6.8-9"], [35, "Osterzeit", "psa.118.24"],
  [39, "Christi Himmelfahrt", "act.1.9-11"], [49, "Pfingsten", "act.2.1-4"],
];

function addSeries(plan: YearPlan, anchor: number, entries: readonly DayEntry[]) {
  for (const [offset, label, readingId] of entries) plan.set(anchor + offset, [label, readingId]);
}

function addChristmas(plan: YearPlan, year: number, calendar: ChurchCalendar) {
  const western = calendar === "western";
  const christmas = (western ? civilDay : julianDay)(year, 12, 25);
  if (western) {
    const christmasEve = christmas - 1;
    const firstAdvent = christmasEve - weekday(christmasEve) - 21;
    addSeries(plan, firstAdvent, advent);
  } else {
    addSeries(plan, christmas, nativityFast);
  }
  plan.set(christmas - 1, [western ? "Heiligabend" : "Vorabend der Geburt Christi", "luk.2.10-11"]);
  plan.set(christmas, [western ? "Weihnachten" : "Geburt Christi", "joh.1.14"]);
  plan.set(christmas + 1, [western ? "Zweiter Weihnachtstag" : "Weihnachtszeit", "isa.9.6"]);
}

function churchYear(year: number, calendar: ChurchCalendar): YearPlan {
  const plan: YearPlan = new Map();
  const western = calendar === "western";
  if (western) {
    plan.set(civilDay(year, 1, 1), ["Neujahr", "num.6.24-26"]);
    plan.set(civilDay(year, 1, 6), ["Epiphanias", "mat.2.9-11"]);
    plan.set(civilDay(year, 12, 31), ["Jahresabschluss", "psa.90.12"]);
    const october = civilDay(year, 10, 1);
    plan.set(october + (7 - weekday(october)) % 7, ["Erntedank", "psa.107.1"]);
  } else {
    // Julian December spans two civil calendar years.
    addChristmas(plan, year - 1, calendar);
    plan.set(julianDay(year, 1, 6), ["Theophanie · Taufe Jesu", "mat.3.16-17"]);
  }
  addChristmas(plan, year, calendar);
  const easter = easterSunday(year, calendar);
  plan.set(easter - (western ? 46 : 48), [western ? "Aschermittwoch" : "Beginn der Großen Fastenzeit", "joe.2.13"]);
  passionSundays.forEach((id, week) =>
    plan.set(easter - 42 + week * 7, [western ? "Passionszeit" : "Große Fastenzeit", id]));
  addSeries(plan, easter, easterSeason);
  plan.set(easter - 3, [western ? "Gründonnerstag" : "Großer Donnerstag", "joh.13.34"]);
  plan.set(easter - 2, [western ? "Karfreitag" : "Großer Freitag", "luk.23.46"]);
  plan.set(easter - 1, [western ? "Karsamstag" : "Großer Samstag", "luk.23.55-56"]);
  plan.set(easter + 50, [western ? "Pfingstmontag" : "Tag des Heiligen Geistes", "rom.8.14"]);
  if (!western) {
    plan.set(easter, ["Pascha · Ostern", "mat.28.5-6"]);
    plan.set(easter + 1, ["Lichter Montag", "luk.24.28-32"]);
  }
  return plan;
}

const calendars = new Map<ChurchCalendar, { year: number; plan: YearPlan }>();

function findOccasion(day: number, year: number, calendar: ChurchCalendar) {
  let entry = calendars.get(calendar);
  if (entry?.year !== year) {
    entry = { year, plan: churchYear(year, calendar) };
    calendars.set(calendar, entry);
  }
  return entry.plan.get(day);
}

// Step across the canon to rotate through distant books while visiting every entry once.
function cycleStride(count: number) {
  let stride = Math.max(1, Math.floor(count * 0.382));
  while (true) {
    let a = count, b = stride;
    while (b !== 0) [a, b] = [b, a % b];
    if (a === 1) return stride;
    stride++;
  }
}

const narrativeSeries = [
  { title: "Die Schöpfung", month: 7, start: 14, readings: ["gen.1.3-5", "gen.1.11-12", "gen.1.26-27", "gen.2.2-3"] },
  { title: "Rut und Noomi", month: 9, start: 15, readings: ["rut.1.16-17", "rut.2.10-12", "rut.3.9-11", "rut.4.13-15"] },
];
const seriesReadings = narrativeSeries.flatMap((series) => series.readings);
const seriesIds = new Set(seriesReadings);
const ordinaryReadings = todayReadings.filter((reading) => !seriesIds.has(reading.id));
const ordinaryStride = cycleStride(ordinaryReadings.length);
const cycleStartYear = 2026;
const cycleStart = civilDay(cycleStartYear, 1, 1);

function occasionPlan(label: string, id: string): TodayPlan {
  const reading = findTodayReading(id);
  if (!reading) throw new Error(`Kalenderlesung fehlt: ${id}`);
  return { reading, occasion: label };
}

export function todayPlan(date: Date, calendar: CalendarPreference = defaultCalendar): TodayPlan {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (!Number.isFinite(year)) throw new RangeError("Für den Tagesvers wird ein gültiges Datum benötigt.");
  const ordinal = civilDay(year, month, day);
  if (calendar !== "none") {
    const occasion = findOccasion(ordinal, year, calendar);
    if (occasion) return occasionPlan(...occasion);
  }
  // Pause the ordinary cycle during each story so the following reading is retained.
  let precedingSeriesDays = (year - cycleStartYear) * seriesReadings.length;
  for (const series of narrativeSeries) {
    const elapsed = ordinal - civilDay(year, series.month, series.start);
    if (elapsed < 0) break;
    const length = series.readings.length;
    if (elapsed < length) return occasionPlan(`${series.title} · Teil ${elapsed + 1} von ${length}`, series.readings[elapsed]);
    precedingSeriesDays += length;
  }
  const count = ordinaryReadings.length;
  const slot = ((ordinal - cycleStart - precedingSeriesDays) * ordinaryStride % count + count) % count;
  return { reading: ordinaryReadings[slot] };
}
