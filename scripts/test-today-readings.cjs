const assert = require("node:assert/strict");
const test = require("node:test");
const catalogue = require("../src/data/todayReadingCatalog.json");
const bible = require("../src/data/luther1912.json");

function bounds(id) {
  const match = /^(\w+)\.(\d+)\.(\d+)(?:-(\d+))?$/.exec(id);
  assert.ok(match, id);
  const [, book, chapter, first, last = first] = match;
  const verses = bible[book]?.[Number(chapter) - 1];
  assert.ok(verses && Number(first) >= 1 && Number(first) <= Number(last) && Number(last) <= verses.length, id);
  return { book, chapter: Number(chapter), first: Number(first), last: Number(last) };
}

test("Lesungen und Kontexte haben gültige Grenzen und einen eigenen Grund in der vorhandenen Ausgabe", () => {
  for (const decisions of [catalogue.readings, catalogue.context]) {
    const books = new Set();
    for (const [id, reason] of Object.entries(decisions)) {
      books.add(bounds(id).book);
      assert.ok(reason.trim().length, id);
    }
    assert.deepEqual(books, new Set(Object.keys(bible)));
  }
  assert.ok(Object.keys(catalogue.readings).length >= 366);
});

test("Psalm 119,105 bleibt trotz Vers- oder Bereichszuordnung bis zum Textabgleich für Heute gesperrt", () => {
  assert.match(catalogue.context["psa.119.105"], /Wort|Volltext/);
  for (const id of Object.keys(catalogue.readings)) {
    const { book, chapter, first, last } = bounds(id);
    assert.ok(book !== "psa" || chapter !== 119 || first > 105 || last < 105, id);
  }
});

test("Philipper 4,13 bleibt im Zusammenhang von Hunger und Überfluss", () => {
  assert.ok(catalogue.context["phi.4.13"]);
  assert.ok(catalogue.readings["phi.4.11-13"]);
  assert.equal(catalogue.readings["phi.4.13"], undefined);
});

test("Gebete, Gottesrede und Ruf zum Aufbrechen behalten ihre vollständigen Gedanken", () => {
  for (const [fragment, passage] of [
    ["exo.3.7", "exo.3.7-8"],
    ["psa.103.1-2", "psa.103.1-5"],
    ["sol.2.10-12", "sol.2.10-13"],
    ["phi.1.3-4", "phi.1.3-6"],
    ["1pe.1.3-4", "1pe.1.3-5"],
    ["2pe.1.5-7", "2pe.1.3-7"],
  ]) {
    assert.ok(catalogue.readings[passage], passage);
    assert.equal(catalogue.readings[fragment], undefined, fragment);
  }
});
