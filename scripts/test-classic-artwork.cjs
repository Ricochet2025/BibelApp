// The Node registry supplies asset handles like Metro while the resolver runs its normal TypeScript.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const root = path.join(__dirname, "..");
const catalog = require("../Themes/Classic/motive/stellen.json");
const names = require("../src/data/bookNames.json");
const luther = require("../src/data/luther1912.json");
const editions = require("../src/data/editions/index.json");

function loadArtwork() {
  const sources = Object.fromEntries(catalog.map(({ id }) => [id, {
    source: id + "/full", width: 720, height: 1280, thumbnail: { source: id + "/tile", width: 480, height: 480 },
  }]));
  const filename = path.join(root, "src/data/classicArtwork.ts");
  function compile(file) {
    const mod = new Module(file);
    const original = Module.createRequire(file);
    mod.require = (id) => {
      if (id === "./classicImageFiles") return { classicImageFiles: sources };
      if (id === "./bible") return compile(path.join(path.dirname(file), "bible.ts"));
      if (/\.(png|jpg)$/.test(id)) {
        assert.ok(fs.existsSync(path.resolve(path.dirname(file), id)), id);
        return id;
      }
      return original(id);
    };
    mod._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    }).outputText, file);
    return mod.exports;
  }
  return compile(filename);
}
const { artworkFor, artworkForReading, chapterArtwork, chapterGallery, todayArtwork, bookBackground, bookThumbnail } = loadArtwork();

test("Die Zuordnungen folgen der Verszählung genau der bezeichneten Ausgabe", () => {
  const ids = new Set(), areas = new Set();
  for (const entry of catalog) {
    assert.ok(!ids.has(entry.id), entry.id);
    ids.add(entry.id);
    if (entry.sourceId) {
      assert.equal(todayArtwork(entry.sourceId).id, entry.id);
      continue;
    }
    const { edition, bookId, chapter, start, end } = entry;
    areas.add(edition);
    const book = edition === "luther" ? luther[bookId] : undefined;
    let valid;
    if (book) {
      valid = new Set(book[chapter - 1].map((_, i) => i + 1));
    } else {
      const metadata = editions[edition].find((item) => item.id === bookId);
      const section = metadata.sections.indexOf("Kapitel " + chapter);
      assert.notEqual(section, -1, entry.id);
      const text = require("../src/data/editions/" + edition + ".json")[bookId][section];
      valid = new Set([...text.matchAll(/^(\d+)\s/gm)].map((m) => Number(m[1])));
    }
    assert.ok(valid.has(start) && valid.has(end) && start <= end, entry.id);
    assert.ok(chapterArtwork(edition, bookId, chapter).some((image) => image.id === entry.id));
    const matched = entry.verses ?? Array.from({ length: end - start + 1 }, (_, i) => start + i);
    assert.ok(matched.length && matched.every((verse) => valid.has(verse) && verse >= start && verse <= end));
    for (const verse of matched) {
      assert.equal(artworkFor({ bookId, chapter, verse }, edition).id, entry.id);
    }
  }
  assert.equal(ids.size, catalog.length);
  assert.deepEqual([...areas].sort(), ["luther", "menge", "septuaginta", "vulgata"]);
  assert.equal(new Set(catalog.filter((entry) => entry.edition === "luther").map((entry) => entry.bookId)).size, 66);
});

test("Stellenmotive, Werkzitate und Buchkacheln behalten ihre jeweilige Zuordnung", () => {
  assert.equal(artworkFor({ bookId: "Psalm", chapter: 23, verse: 1 }).id, "img_000001");
  assert.equal(artworkFor({ bookId: "psa", chapter: 119, verse: 105 }), undefined);
  assert.equal(artworkFor({ bookId: "psa", chapter: 151, verse: 2 }, "septuaginta").id, "motif-162");
  assert.equal(artworkFor({ bookId: "psa", chapter: 151, verse: 2 }, "vulgata"), undefined);
  assert.equal(artworkFor({ bookId: "bar", chapter: 6, verse: 7 }, "menge"), undefined);
  assert.equal(artworkFor({ bookId: "ecc", chapter: 3, verse: 7 }).id, "motif-014");
  assert.equal(artworkFor({ bookId: "ecc", chapter: 3, verse: 3 }), undefined);
  assert.equal(todayArtwork("augustinus/bekenntnisse/1/1").id, "motif-164");
  // The lookout in Habakkuk stays above center on the tile, while the full painting stays centered.
  const watch = artworkFor({ bookId: "hab", chapter: 2, verse: 1 });
  assert.equal(watch.id, bookThumbnail("hab").id);
  assert.deepEqual(watch.focus, { x: 0.5, y: 0.5 });
  assert.ok(bookThumbnail("hab").focus.y < 0.5);
});

test("Die Kapitelgalerie enthält das Buchbild genau einmal und kennzeichnet seine Rolle", () => {
  for (const edition of ["luther", ...Object.keys(editions)]) {
    const genesis = bookBackground("gen");
    for (const chapter of [undefined, 1, 2, 9]) {
      const figures = chapterGallery(edition, "gen", chapter);
      assert.deepEqual(figures.filter(figure => figure.isBook).map(figure => figure.image.id), [genesis.id]);
      const passages = chapterArtwork(edition, "gen", chapter);
      assert.deepEqual(figures.filter(figure => figure.passage).map(figure => figure.image.id),
        [...passages].sort((a, b) => a.start - b.start).map(image => image.id));
      assert.equal(figures.length, new Set(figures.map(figure => figure.image.id)).size);
    }
  }
  assert.deepEqual(chapterGallery("luther", "gen", 9).map(figure => [figure.image.id, !!figure.passage, figure.isBook]),
    [["motif-024", true, false], ["motif-001", false, true]]);
  assert.ok(chapterGallery("luther", "gen", 1).some(figure => figure.passage && figure.isBook));
});

test("Jeder Bucheintrag hat ein gemeinsames hochauflösendes Buchmotiv und die passende Kachel", () => {
  const allIds = new Set([...Object.keys(names), ...Object.values(editions).flat().map((book) => book.id)]);
  const mapping = require("../Themes/Classic/motive/buchmotive.json");
  assert.deepEqual(new Set(Object.keys(mapping.books)), allIds);
  for (const bookId of allIds) {
    const full = bookBackground(bookId);
    assert.equal(full.id, mapping.books[bookId], bookId);
    assert.equal(full.source, full.id + "/full");
    assert.equal(bookThumbnail(bookId).source, full.id + "/tile");
  }
  for (const edition of ["luther", ...Object.keys(editions)]) {
    const ref = { bookId: "gen", chapter: 2, verse: 1 };
    assert.equal(todayArtwork("Genesis 2,1", ref, edition).source, "motif-001/full");
  }
  assert.equal(bookBackground("1. Mose").id, bookBackground("gen").id);
  assert.equal(bookBackground("esg").id, bookBackground("est").id);
  assert.equal(bookBackground("dag").id, bookBackground("dan").id);
  assert.equal(bookBackground("lje").id, "motif-163");
  assert.equal(bookBackground("3ma").title, "Papyrus und Schreibrohr");
  assert.equal(bookBackground("4ma").title, "Der Wettlauf als Bild der Standhaftigkeit");
  assert.match(bookBackground("unbekannt").id, /^(wald|wiese|wasser|gewebe)$/);
});

test("Abgeglichene Parallelstellen teilen das Motiv, abweichende Zählungen behalten das Buchbild", () => {
  const ref = { bookId: "bar", chapter: 6, verse: 7 };
  assert.equal(bookBackground("bar").id, "motif-158");
  assert.equal(todayArtwork("bar/6/7", ref, "vulgata").id, "motif-163");
  const psalm = { bookId: "psa", chapter: 150, verse: 4 };
  assert.equal(todayArtwork("psa/150/4", psalm, "septuaginta").id, "motif-004");
  assert.equal(todayArtwork("psa/151/2", { ...psalm, chapter: 151, verse: 2 }, "septuaginta").id, "motif-162");
  const prediger = { bookId: "ecc", chapter: 4, verse: 10 };
  assert.equal(todayArtwork("ecc/4/10", prediger, "luther").id, "motif-135");
  assert.equal(todayArtwork("ecc/4/10", prediger, "menge").id, "motif-135");
});

test("Ganze Lesungen und einzelne Verse verwenden ihren jeweiligen Bildausschnitt im Stellenkatalog", () => {
  for (const edition of ["luther", "menge", "vulgata"]) {
    const ref = { bookId: "luk", chapter: 24, verse: 28 };
    assert.equal(artworkForReading(ref, 32, edition).id, "motif-026");
    assert.equal(artworkFor({ ...ref, verse: 30 }, edition).id, "motif-026");
    assert.equal(artworkForReading({ bookId: "luk", chapter: 2, verse: 6 }, 7, edition).id, "motif-087");
    assert.equal(artworkForReading({ bookId: "luk", chapter: 2, verse: 10 }, 11, edition).id, "motif-035");
    assert.equal(artworkForReading({ bookId: "mat", chapter: 2, verse: 9 }, 11, edition).id, "motif-165");
  }
  assert.equal(artworkForReading({ bookId: "rut", chapter: 1, verse: 16 }, 17, "septuaginta").id, "motif-169");
  assert.equal(artworkForReading({ bookId: "psa", chapter: 4, verse: 9 }, 10, "vulgata").id, "motif-181");
  assert.equal(artworkForReading({ bookId: "psa", chapter: 25, verse: 4 }, 5, "menge").id, "motif-184");
  assert.equal(artworkForReading({ bookId: "psa", chapter: 24, verse: 4 }, 5, "septuaginta").id, "motif-184");
  assert.equal(artworkForReading({ bookId: "luk", chapter: 24, verse: 13 }, 15).id, "motif-026");
  assert.equal(artworkFor({ bookId: "psa", chapter: 90, verse: 12 }, "vulgata"), undefined);
  assert.equal(artworkForReading({ bookId: "gen", chapter: 2, verse: 1 }, 3).id, bookBackground("gen").id);
  for (const item of catalog) {
    for (const edition of item.parallelEditions ?? []) {
      const { bookId, chapter, start, end } = item;
      const index = editions[edition].find(book => book.id === bookId).sections.indexOf("Kapitel " + chapter);
      assert.notEqual(index, -1, item.id + "/" + edition);
      const section = require("../src/data/editions/" + edition + ".json")[bookId][index];
      const verses = new Set([...section.matchAll(/^(\d+)\s/gm)].map(match => Number(match[1])));
      for (let verse = start; verse <= end; verse++) assert.ok(verses.has(verse), [item.id, edition, verse].join("/"));
      assert.ok(chapterArtwork(edition, bookId, chapter).some(art => art.id === item.id));
    }
  }
});

test("Jede kuratierte Bildverknüpfung verweist auf eine aktive Lesung und ein vorhandenes Motiv", () => {
  const { readings } = require("../src/data/todayReadingCatalog.json");
  const motifIds = new Set(catalog.map(image => image.id));
  const covered = new Set();
  for (const group of ["at", "weisheit", "nt"]) {
    const links = require("../Themes/Classic/motive/lesungsmotive-" + group + ".json");
    for (const [id, imageId] of Object.entries(links)) {
      assert.ok(Object.hasOwn(readings, id) && !covered.has(id), id);
      assert.ok(motifIds.has(imageId), imageId);
      const [bookId, chapter, range] = id.split(".");
      const [verse, last = verse] = range.split("-").map(Number);
      assert.equal(artworkForReading({ bookId, chapter: Number(chapter), verse }, last).id, imageId, id);
      covered.add(id);
    }
  }
});

test("Alle vier verbleibenden Standardbilder behalten ihre bisherige Zuordnung", () => {
  const slots = ["wiese", "wald", null, "gewebe", "wasser"];
  const active = new Set(slots.filter(Boolean));
  const reassigned = new Set();
  for (let i = 0; i < 500; i++) {
    const key = "luther1912/gen/1/" + i;
    let hash = 2166136261;
    for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    const old = slots[(hash >>> 0) % slots.length];
    const current = todayArtwork(key).id;
    assert.ok(active.has(current));
    if (old) assert.equal(current, old);
    else reassigned.add(current);
  }
  assert.deepEqual(reassigned, active);
});
