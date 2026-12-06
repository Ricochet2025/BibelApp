const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const source = require("../Sources/Charakterbibliothek/Charakterbibliothek.json");
const illustrated = require("../Sources/Charakterbibliothek/Portraetseiten.json");
const reader = require("../src/data/figureDossiers.json");
const pictureCaptions = require("../src/data/figurePortraitContent.json");

// Metro resolves images to asset identifiers. Here a verified local filename
// stands in for that identifier so the real directory can be opened in Node.
function loadData(file) {
  const instance = new Module(file);
  instance.require = (id) => {
    const target = path.resolve(path.dirname(file), id);
    if (fs.existsSync(target + ".ts")) return loadData(target + ".ts");
    if (target.endsWith(".json")) return require(target);
    return require.resolve(target);
  };
  const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 },
  });
  instance._compile(compiled.outputText, file);
  return instance.exports;
}

test("Jedes Dossier ist mit oder ohne Porträt erreichbar und behält seine Belege und Bilder", () => {
  const { getFigureDirectory } = loadData(path.resolve(__dirname, "../src/data/figurePortraits.ts"));
  const directory = getFigureDirectory();
  const portraits = new Map(illustrated.map((page) => [page.id, page]));
  assert.equal(directory.size, source.figuren.length);
  for (const original of source.figuren) {
    const page = directory.get(original.id);
    assert.ok(page.name && page.description && page.refs.length, original.id);
    for (const phase of page.phases) assert.ok(phase.label && phase.ref && phase.text, original.id);
    for (const relation of page.family) assert.ok(directory.has(relation.target), relation.target);
    for (const id of page.incoming) assert.ok(directory.has(id), id);
    assert.equal(Boolean(page.portrait), portraits.has(original.id));
    if (page.portrait) assert.ok(page.portrait.source && page.portrait.thumbnail);
    const expected = new Set((portraits.get(original.id)?.scenes ?? []).map((scene) => scene.key));
    for (const motif of original.artwork) expected.add("motif-" + String(motif).padStart(3, "0"));
    assert.deepEqual(new Set(page.scenes.map((scene) => scene.key)), expected);
    for (const scene of page.scenes) assert.ok(scene.description && scene.source && scene.thumbnail, scene.key);
  }
});

function allowedKeys(record, allowed, location) {
  for (const field of Object.keys(record)) {
    assert.ok(allowed.includes(field), location + " enthält das nicht freigegebene Feld " + field);
  }
}

test("Die ausgelieferten Figuren- und Bilddaten verwenden nur die öffentlichen Felder", () => {
  allowedKeys(reader, ["figuren", "motive", "redirects"], "Dossierkatalog");
  for (const person of reader.figuren) {
    allowedKeys(person, ["id", "name", "aliases", "type", "description", "descriptionLinks", "role",
      "identityNote", "additionalNotes", "parallelRefs", "phases", "family", "incoming", "refs", "refExcerpt", "artwork"], person.id);
    for (const phase of person.phases) allowedKeys(phase, ["label", "ref", "text", "textLinks"], person.id);
    for (const relation of person.family) allowedKeys(relation, ["kind", "target", "ref", "uncertain", "note"], person.id);
    if (person.refExcerpt) allowedKeys(person.refExcerpt, ["ref", "text", "links", "edition", "bookId", "section"], person.id);
  }
  for (const [id, motif] of Object.entries(reader.motive)) {
    allowedKeys(motif, ["title", "reference", "description"], id);
  }
  for (const person of pictureCaptions) {
    allowedKeys(person, ["id", "name", "aliases", "portrait", "scenes"], person.id);
    allowedKeys(person.portrait, ["phase", "ref"], person.id);
    for (const scene of person.scenes) allowedKeys(scene, ["key", "title", "reference", "description"], scene.key);
  }
});

test("Öffentliche Textfelder enthalten weder Registerplatzhalter noch die internen Gestaltungsnotizen", () => {
  const designNotes = new Set(illustrated.map((page) => page.designNote).filter(Boolean));
  for (const person of source.figuren) {
    for (const note of [person.marker, person.designNote]) if (note) designNotes.add(note);
    // Some scene records use the biblical action itself as the reason for an illustration.
    if (person.designReason && person.designReason !== person.description) designNotes.add(person.designReason);
    for (const phase of person.phases) {
      for (const note of [phase.look, phase.presence, phase.reason]) if (note) designNotes.add(note);
    }
  }
  const editorialTerms = /Registerporträt|Zeichenfassung|Gestaltungsvorschlag|Porträtentwurf|Bildplanung|Bildauftrag|im Hauptregister|Einordnung in TIPNR|Redaktioneller Beleg|für die Bildgestaltung|gezeichnetes Erkennungsmerkmal|seine beiden Bilder verbinden/i;
  function inspect(value, location) {
    if (typeof value === "string") {
      assert.ok(!designNotes.has(value), location + " übernimmt eine interne Gestaltungsnotiz: " + value);
      assert.doesNotMatch(value, editorialTerms, location);
    } else if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) inspect(child, location + "." + key);
    }
  }
  for (const person of reader.figuren) inspect(person, person.id);
  for (const person of pictureCaptions) inspect(person, person.id);
  inspect(reader.motive, "motive");
  const abdiel = reader.figuren.find((person) => person.id === "tipnr-H5661");
  assert.equal(abdiel.phases.length, 0, "Für Abdiel ist keine eigene Lebensphase belegt.");
  assert.ok(abdiel.family.some((relation) => relation.target === "tipnr-H1476H"));
  assert.ok(abdiel.refExcerpt.text.includes("Abdiels"));
});

test("App-Module laden aus der internen Bilddokumentation ausschließlich die veröffentlichten Bilddateien", () => {
  const src = path.resolve(__dirname, "../src");
  const privateLibrary = path.resolve(__dirname, "../Sources/Charakterbibliothek");
  const privateCatalog = path.resolve(__dirname, "../bildkatalog.json");
  const forbiddenPlanningFile = /(?:^|\/)(?:Produktionsprompts|Bildauftraege[^/]*|Motivplan)\.(?:json|md)$/iu;
  const allowedAssets = new Set();
  for (const { portrait } of source.figuren) {
    if (!portrait) continue;
    const { dir, name } = path.parse(portrait.path);
    allowedAssets.add(portrait.path);
    allowedAssets.add(path.join(dir, name + ".jpg"));
    allowedAssets.add(path.join(dir, "Vorschaubilder", name + ".jpg"));
  }
  const sceneImages = require("../Sources/Charakterbibliothek/Szenenbilder/Verzeichnis.json");
  for (const scene of Object.values(sceneImages)) {
    allowedAssets.add(path.join("Szenenbilder", scene.file));
    allowedAssets.add(path.join("Szenenbilder", "Vorschaubilder", scene.file));
  }
  for (const name of fs.readdirSync(src, { recursive: true })) {
    if (!/\.[jt]sx?$/.test(name)) continue;
    const file = path.join(src, name);
    const imports = ts.preProcessFile(fs.readFileSync(file, "utf8"), true, true).importedFiles;
    for (const { fileName } of imports) {
      const target = path.resolve(path.dirname(file), fileName);
      assert.notEqual(target, privateCatalog, name);
      assert.doesNotMatch(target, forbiddenPlanningFile, name);
      if (target.startsWith(privateLibrary + path.sep)) {
        const asset = path.relative(privateLibrary, target);
        assert.ok(allowedAssets.has(asset), name + " lädt internes Arbeitsmaterial: " + asset);
      }
    }
  }
});

test("Verlinkte Zitate im Dossier behalten die Position im Wortlaut der jeweiligen Ausgabe", () => {
  const aaron = reader.figuren.find((person) => person.id === "tipnr-H0175");
  for (const [ref, name] of [["Jesus Sirach 45,6", "Aaron"], ["1. Esdras 5,5", "Ἀαρὼν"]]) {
    const phase = aaron.phases.find((entry) => entry.ref === ref);
    assert.ok(phase.textLinks.some(([a, b, id]) => id === aaron.id && phase.text.slice(a, b) === name));
  }
  const alexander = reader.figuren.find((person) => person.id === "tipnr-G0223I");
  const link = alexander.descriptionLinks.find(([, , id]) => id === alexander.id);
  assert.equal(alexander.description.slice(link[0], link[1]), "Alexander");
  assert.ok(link[0] > alexander.description.indexOf("„"));
});

test("Ausgabenspezifische Dossiers zitieren die Namensform ihrer eigenen Quelle", () => {
  for (const [id, name] of [
    ["red-admin-im-stammbaum-nach-lukas", "Admin"], ["red-arni-im-stammbaum-nach-lukas", "Arni"],
    ["zus-jonathan-sohn-absaloms", "Jonathan"],
  ]) {
    const figure = reader.figuren.find((person) => person.id === id);
    const excerpt = figure.refExcerpt;
    assert.equal(excerpt.edition, "menge");
    assert.ok(excerpt.text.includes(name));
    const section = require("../src/data/editions/menge.json")[excerpt.bookId][excerpt.section];
    assert.ok(section.includes(excerpt.text));
    assert.ok(!figure.designReason);
  }
  const gog = reader.figuren.find((person) => person.id === "red-gog-der-weissagung");
  assert.equal(gog.type, "Vision");
  assert.ok(gog.refs.every((ref) => ref.startsWith("Hesekiel")));
});

test("Alte Dossierlinks öffnen den gemeinsamen Eintrag mit allen Namen und Belegen", () => {
  const identities = require("../Sources/Charakterbibliothek/Personengleichsetzungen.json");
  const { getFigureDirectory, getFigureById } = loadData(path.resolve(__dirname, "../src/data/figurePortraits.ts"));
  const directory = getFigureDirectory();
  assert.equal(identities.length, 9);
  assert.deepEqual(reader.redirects, source.redirects);
  for (const { primary, secondary, aliases, refs, note, sources } of identities) {
    const page = getFigureById(secondary);
    assert.equal(page, directory.get(primary), secondary);
    assert.equal(reader.redirects[secondary], primary);
    assert.ok(!directory.has(secondary), secondary);
    assert.ok(aliases.every((alias) => [page.name, ...page.aliases].includes(alias)), primary);
    assert.ok(refs.every((ref) => page.refs.includes(ref)), primary);
    assert.equal(page.identityNote, note);
    assert.ok(sources.length && sources.every((url) => new URL(url).protocol === "https:"));
  }
  for (const page of directory.values()) {
    for (const spans of [page.descriptionLinks, page.refExcerpt?.links, ...page.phases.map((p) => p.textLinks)]) {
      for (const [, , target] of spans ?? []) assert.ok(directory.has(target), target);
    }
  }
});

test("Die gemeinsame Sängerfamilie hat pro Generation eine belegte Eltern-Kind-Beziehung", () => {
  const figures = new Map(reader.figuren.map((person) => [person.id, person]));
  for (const [child, parent] of [
    ["tipnr-H4983G", "tipnr-H4316G"], ["tipnr-H4316G", "tipnr-H2139J"], ["tipnr-H2139J", "tipnr-H0623G"],
  ]) {
    for (const [from, to, kind] of [[child, parent, "Vater"], [parent, child, "Kind"]]) {
      const relatives = figures.get(from).family.filter((r) => r.target === to);
      assert.equal(relatives.length, 1, from);
      assert.equal(relatives[0].kind, kind);
      assert.match(relatives[0].ref, /Nehemia 12,35/);
    }
  }
  assert.ok(figures.get("tipnr-H7935L").family.find((r) => r.target === "tipnr-H8098R").uncertain);
});
