const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

function load(relative, mocks) {
  const file = path.resolve(__dirname, "..", relative);
  const instance = new Module(file);
  instance.require = (id) => Object.hasOwn(mocks, id) ? mocks[id] : require(path.resolve(path.dirname(file), id));
  const result = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  instance._compile(result.outputText, file);
  return instance.exports;
}

test("Der Augustinus-Lesetext entspricht dem gesamten Abschnitt Bekenntnisse I, 1", () => {
  const { augustine } = load("src/data/augustine.ts", {});
  // Prüfsumme des Absatzes aus der Hofmann-EPUB ohne Fußnotenziffern und Seitenverweis.
  const expected = "b5ed0c59258ef1091766321ebcfd3b1150adc24e4e4a95e5eb5a128f22568421";
  assert.equal(createHash("sha256").update(augustine.text).digest("hex"), expected);
});

test("Ein gespeicherter Einzelvers und zwei Bereiche mit gleichem Anfang bleiben unabhängig", async () => {
  const single = { bookId: "luk", chapter: 2, verse: 10 };
  const short = { ...single, endVerse: 11 };
  const long = { ...single, endVerse: 12 };
  const legacy = { ...single, createdAt: "2025-01-01" };
  const data = new Map([["bookmarks", JSON.stringify([legacy])]]);
  const storage = load("src/lib/storage.ts", {
    "@react-native-async-storage/async-storage": {
      getItem: async (key) => data.get(key) ?? null,
      setItem: async (key, value) => data.set(key, value),
    },
    "../types/bible": load("src/types/bible.ts", {}),
    "../data/readingEditions": { isEdition: () => false },
    "./profile": {},
  });
  const bible = load("src/data/bible.ts", {});
  const text = bible.passageText(short);
  assert.equal(text, [10, 11].map((verse) => bible.getVerse({ ...single, verse }).text).join(" "));
  assert.equal(bible.formatReference(short), "Lukas 2,10–11");
  assert.equal(bible.formatReference(legacy), "Lukas 2,10");
  assert.equal(bible.passageText({ ...single, endVerse: 99 }), undefined);
  await Promise.all([storage.toggleBookmark(short), storage.toggleBookmark(long)]);
  assert.deepEqual((await storage.getBookmarks()).map((b) => b.endVerse), [undefined, 11, 12]);
  await storage.toggleBookmark(short);
  assert.deepEqual((await storage.getBookmarks()).map((b) => b.endVerse), [undefined, 12]);
  await storage.toggleFavorite(short, text);
  assert.deepEqual((await storage.getFavorites()).map((f) => [f.endVerse, f.text]), [[11, text]]);
  await storage.saveReadingPosition(long);
  assert.deepEqual(await storage.getReadingPosition(), long);
});
