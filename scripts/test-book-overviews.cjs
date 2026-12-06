const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { execFileSync } = require("node:child_process");
const ts = require("typescript");
const root = path.join(__dirname, "..");
const file = path.join(root, "src/lib/bookOverview.ts");
const instance = new Module(file);
instance.require = Module.createRequire(file);
instance._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText, file);
const { getBookOverview } = instance.exports;
const overviews = require("../src/data/bookOverviews.json");
const historicalEditions = require("../src/data/editions/index.json");
const luther = require("../src/data/luther1912.json");

function checkBook(edition, id, versesOf) {
  const overview = getBookOverview(edition, id);
  assert.ok(overview?.text.trim() && overview.references.length, `${edition}.${id}`);
  for (const reference of overview.references) {
    const [chapter, first, last] = reference.split(/[,–]/).map(Number);
    const verses = versesOf(chapter);
    const where = `${edition}.${id} ${reference}`;
    assert.ok(verses.length, where);
    if (first) assert.ok(verses.includes(first), where);
    if (last) assert.ok(verses.includes(last) && last >= first, where);
  }
}

test("Zu jedem Buch jeder Ausgabe gibt es offline einen Überblick mit vorhandenen Belegstellen", () => {
  const used = new Set();
  for (const [id, chapters] of Object.entries(luther)) {
    checkBook("luther", id, number => (chapters[number - 1] ?? []).map((_, i) => i + 1));
    used.add(id);
    if (overviews["luther." + id]) used.add("luther." + id);
  }
  for (const [edition, books] of Object.entries(historicalEditions)) {
    const texts = require(`../src/data/editions/${edition}.json`);
    for (const { id, sections } of books) {
      checkBook(edition, id, number => sections.flatMap((label, index) => {
        if (label !== "Kapitel " + number) return [];
        return Array.from(texts[id][index].matchAll(/^(\d+)[a-z]?(?:[-–]\d+[a-z]?)?\s/gm), match => Number(match[1]));
      }));
      used.add(id);
      if (overviews[edition + "." + id]) used.add(edition + "." + id);
    }
  }
  assert.deepEqual([...used].sort(), Object.keys(overviews).sort());
});

test("Sammelbände, Zusätze und die Psalmen folgen der gewählten Ausgabe", () => {
  assert.match(getBookOverview("septuaginta", "ezr").text, /Nehemia/);
  assert.match(getBookOverview("septuaginta", "psa").text, /Psalm 151/);
  assert.match(getBookOverview("vulgata", "dan").text, /Susanna/);
  assert.match(getBookOverview("vulgata", "bar").text, /Brief des Jeremia/);
  assert.match(getBookOverview("menge", "addest").text, /Gegenbefehl/);
  assert.deepEqual(getBookOverview("menge", "addest").references, ["6", "7"]);
  assert.equal(getBookOverview("luther", "gen"), getBookOverview("menge", "gen"));
});

test("App und dokumentierte Lesefassung stimmen überein", () => {
  execFileSync("python3", [path.join(root, "scripts/build-book-overviews.py"), "--check"]);
});
