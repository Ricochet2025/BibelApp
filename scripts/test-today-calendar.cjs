const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const test = require("node:test");
const ts = require("typescript");

function load(file) {
  const mod = new Module(file);
  const localRequire = Module.createRequire(file);
  mod.require = (id) => {
    const source = path.resolve(path.dirname(file), id + ".ts");
    return id.startsWith(".") && fs.existsSync(source) ? load(source) : localRequire(id);
  };
  mod._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText, file);
  return mod.exports;
}

const { todayPlan } = load(path.join(__dirname, "../src/data/todayCalendar.ts"));
const date = (year, month, day, hour = 12) => new Date(year, month - 1, day, hour);
const reading = (year, month, day, calendar) => todayPlan(date(year, month, day), calendar).reading.id;

test("Westliches und orthodoxes Ostern in gemeinsamen und abweichenden Festjahren", () => {
  for (const [year, westernMonth, westernDay, easternMonth, easternDay] of [
    [2024, 3, 31, 5, 5], [2025, 4, 20, 4, 20], [2026, 4, 5, 4, 12], [2027, 3, 28, 5, 2],
  ]) {
    for (const [calendar, month, day] of [["western", westernMonth, westernDay], ["orthodox", easternMonth, easternDay]]) {
      for (const [offset, id] of [
        [calendar === "western" ? -46 : -48, "joe.2.13"], [-7, "mat.21.8-9"], [-3, "joh.13.34"],
        [-2, "luk.23.46"], [-1, "luk.23.55-56"], [0, "mat.28.5-6"], [1, "luk.24.28-32"],
        [7, "1pe.1.3-5"], [39, "act.1.9-11"], [49, "act.2.1-4"], [50, "rom.8.14"],
      ]) {
        assert.equal(reading(year, month, day + offset, calendar), id, [year, calendar, offset].join(" "));
      }
    }
  }
});

test("Der fortlaufende Plan besucht den ganzen Katalog in einem Zyklus", () => {
  const { todayReadings } = load(path.join(__dirname, "../src/data/todayReadings.ts"));
  const seen = new Set();
  const first = reading(2025, 12, 31, "none");
  for (let offset = 0; offset < todayReadings.length + 32; offset++) {
    const plan = todayPlan(date(2025, 12, 31 + offset), "none");
    if (offset > 0 && plan.reading.id === first) break;
    if (!plan.occasion) assert.ok(!seen.has(plan.reading.id), plan.reading.id);
    seen.add(plan.reading.id);
  }
  assert.equal(seen.size, todayReadings.length);
});

test("Rut und Schöpfung bilden in jeder Kalenderwahl zusammenhängende Lesefolgen", () => {
  for (const calendar of ["western", "orthodox", "none"]) {
    for (const [month, day, title, references] of [
      [7, 14, "Die Schöpfung", ["gen.1.3-5", "gen.1.11-12", "gen.1.26-27", "gen.2.2-3"]],
      [9, 15, "Rut und Noomi", ["rut.1.16-17", "rut.2.10-12", "rut.3.9-11", "rut.4.13-15"]],
    ]) {
      references.forEach((id, i) => {
        const plan = todayPlan(date(2026, month, day + i), calendar);
        assert.equal(plan.occasion, title + " · Teil " + (i + 1) + " von 4");
        assert.equal(plan.reading.id, id);
      });
    }
  }
});

test("Advent, deutscher Erntedank und julianische Weihnachten über den Jahreswechsel", () => {
  assert.equal(todayPlan(date(2026, 11, 29)).occasion, "1. Advent");
  assert.equal(todayPlan(date(2026, 12, 2)).occasion, "Adventszeit");
  assert.equal(todayPlan(date(2023, 12, 24)).occasion, "Heiligabend"); // zugleich 4. Advent
  assert.equal(todayPlan(date(2026, 10, 4)).occasion, "Erntedank");
  assert.equal(todayPlan(date(2027, 1, 2), "orthodox").occasion, "Weihnachtsfastenzeit");
  assert.equal(reading(2027, 1, 7, "orthodox"), "joh.1.14");
  assert.equal(reading(2027, 1, 19, "orthodox"), "mat.3.16-17");
  assert.equal(reading(2101, 1, 8, "orthodox"), "joh.1.14");
  assert.equal(reading(2101, 1, 20, "orthodox"), "mat.3.16-17");
});

test("Jeder lokale Tag hat offline eine Lesung, auch am Schalttag und bei Zeitumstellung", () => {
  for (const year of [2023, 2024, 2025, 2026, 2027]) {
    const day = date(year, 1, 1, 0);
    while (day.getFullYear() === year) {
      for (const calendar of ["western", "orthodox", "none"]) {
        const plan = todayPlan(day, calendar);
        assert.ok(plan.reading?.reason, String(day));
        if (calendar === "none" && plan.occasion) assert.match(plan.occasion, /^(Rut und Noomi|Die Schöpfung) · Teil/);
        assert.deepEqual(todayPlan(date(year, day.getMonth() + 1, day.getDate(), 23), calendar), plan);
      }
      day.setDate(day.getDate() + 1);
    }
  }
  assert.notEqual(reading(2024, 2, 28, "none"), reading(2024, 2, 29, "none"));
  assert.notEqual(reading(2024, 2, 29, "none"), reading(2024, 3, 1, "none"));
  assert.throws(() => todayPlan(new Date(NaN)), RangeError);
});

test("Das Sperrbildschirm-Widget zeigt die Lesung der App und verlinkt den vollständigen Abschnitt", () => {
  const { makeWidgetCalendar } = require("../widgets/daily-verse/build-calendar.cjs");
  const { passageText, formatReference } = load(path.join(__dirname, "../src/data/bible.ts"));
  const script = makeWidgetCalendar(path.resolve(__dirname, ".."), "bibelapp-test");
  const verseForDay = require("node:vm").runInNewContext(script + "\nverseForDay");
  for (const calendar of ["western", "orthodox", "none"]) {
    const day = new Date(2026, 0, 1, 12);
    while (day.getFullYear() < 2030) {
      const reading = todayPlan(day, calendar).reading;
      const ref = { bookId: reading.bookId, chapter: reading.chapter, verse: reading.firstVerse,
        endVerse: reading.lastVerse };
      const widget = verseForDay(day.getFullYear(), day.getMonth() + 1, day.getDate(), calendar);
      assert.equal(widget.text, passageText(ref));
      assert.equal(widget.ref, formatReference(ref));
      const link = new URL(widget.url);
      assert.equal(link.protocol, "bibelapp-test:");
      assert.equal(link.pathname, "/reader");
      assert.deepEqual(Object.fromEntries(link.searchParams), {
        bookId: ref.bookId, chapter: String(ref.chapter), verse: String(ref.verse),
        ...(ref.endVerse > ref.verse && { endVerse: String(ref.endVerse) }),
      });
      day.setDate(day.getDate() + 1);
    }
  }
});
