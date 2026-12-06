const test = require("node:test");
const assert = require("node:assert/strict");
const bible = require("../src/data/luther1912.json");
const catalog = require("../Sources/Charakterbibliothek/Charakterbibliothek.json");
const editions = require("../src/data/editions/index.json");
const luther = require("../src/data/figureMentions/luther.json");

const ids = new Set(catalog.figuren.map((person) => person.id));
const abraham = "tipnr-H0085", sara = "tipnr-H8283", lot = "tipnr-H3876G";
const mariaKlopas = "red-maria-des-klopas", mariaMagdalena = "tipnr-G3137I";

test("Jede namentlich belegte Person des Personen- und Genealogieregisters ist aus dem Text erreichbar", () => {
  const targets = new Set();
  for (const edition of ["luther", ...Object.keys(editions)]) {
    for (const spans of Object.values(require("../src/data/figureMentions/" + edition + ".json"))) {
      for (const [, , id] of spans) targets.add(id);
    }
  }
  // In Phil 4,22 the household of Caesar is mentioned. The local readings of
  // Prov 30,1 do not name the two addressees Ithiel and Ucal as individuals.
  const implicit = new Set(["tipnr-G3505", "tipnr-H0384H", "tipnr-H0401"]);
  const missing = catalog.figuren.filter((person) =>
    ["Person", "Genealogisch genannte Person"].includes(person.type) &&
    !targets.has(person.id) && !implicit.has(person.id));
  assert.deepEqual(missing.map((person) => person.id + " " + person.name), []);
});

function verseLinks(edition, book, chapter, verse) {
  let line, spans, offset = 0;
  if (edition === "luther") {
    line = bible[book][chapter - 1][verse - 1];
    spans = luther[[book, chapter, verse].join(".")];
  } else {
    const section = editions[edition].find((item) => item.id === book).sections.indexOf("Kapitel " + chapter);
    const text = require("../src/data/editions/" + edition + ".json")[book][section];
    const match = new RegExp("^" + verse + " +[^\\n]*", "m").exec(text);
    assert.ok(match);
    line = match[0]; offset = match.index;
    spans = require("../src/data/figureMentions/" + edition + ".json")[book + "." + section];
  }
  return spans.filter(([a, b]) => a >= offset && b <= offset + line.length)
    .map(([a, b, id]) => [line.slice(a - offset, b - offset), id]);
}

test("Jeder Link liegt auf Wortgrenzen im Originaltext und hat ein vorhandenes Dossier", () => {
  for (const edition of ["luther", ...Object.keys(editions)]) {
    const index = require("../src/data/figureMentions/" + edition + ".json");
    const texts = edition === "luther" ? bible : require("../src/data/editions/" + edition + ".json");
    assert.ok(Object.keys(index).length);
    for (const [key, spans] of Object.entries(index)) {
      const [book, position, verse] = key.split(".");
      const source = edition === "luther" ? texts[book][position - 1][verse - 1] : texts[book][Number(position)];
      assert.equal(typeof source, "string", edition + " " + key);
      let end = 0;
      for (const [a, b, id] of spans) {
        assert.ok(ids.has(id), id);
        assert.ok(Number.isInteger(a) && Number.isInteger(b) && a >= end && b > a && b <= source.length, key);
        const label = source.slice(a, b);
        assert.match(label, /\p{L}/u);
        assert.equal(label, label.trim());
        assert.doesNotMatch(source[a - 1] ?? "", /[\p{L}\p{M}]/u, edition + " " + key + " " + label);
        assert.doesNotMatch(source[b] ?? "", /[\p{L}\p{M}]/u, edition + " " + key + " " + label);
        end = b;
      }
    }
  }
});

test("1. Mose 12,5 berücksichtigt Ortsnamen, Varianten und ausgabenspezifische Auslassungen", () => {
  assert.deepEqual(verseLinks("luther", "gen", 12, 5), [["Abram", abraham], ["Sarai", sara], ["Lot", lot]]);
  assert.deepEqual(verseLinks("vulgata", "gen", 12, 5), [["Sarai", sara], ["Lot", lot]]);
  assert.deepEqual(verseLinks("septuaginta", "gen", 12, 5), [["Ἅβραμ", abraham], ["Σάραν", sara], ["Λὼτ", lot]]);
  assert.deepEqual(verseLinks("menge", "gen", 12, 5),
    [["Abram", abraham], ["Sarai", sara], ["Lot", lot], ["Haran", "tipnr-H2039G"]]);
  const section = require("../src/data/editions/menge.json").gen[12];
  const family = section.indexOf("(Haran)") + 1;
  assert.ok(require("../src/data/figureMentions/menge.json")["gen.12"].some(([a, , id]) => a === family && id === "tipnr-H2039G"));
});

test("Clementina und Septuaginta unterscheiden Vater, Sohn und ausdrücklich benannte Gruppen", () => {
  assert.deepEqual(verseLinks("vulgata", "tob", 4, 1), [["Tobias", "zus-tobit"], ["Tobiam", "zus-tobias"]]);
  assert.deepEqual(verseLinks("septuaginta", "1es", 5, 13),
    [["Υἱοὶ Βηβαὶ", "zus-esd-5-13-g1"], ["υἱοὶ Ἀργαὶ", "zus-esd-5-13-g2"]]);
});

test("Lukas 3,33 erhält die zwei Generationen der Menge-Fassung und die einzelne der Clementina", () => {
  const phrase = verseLinks("menge", "luk", 3, 33);
  assert.deepEqual(phrase.slice(1, 3), [
    ["Admin", "red-admin-im-stammbaum-nach-lukas"], ["Arni", "red-arni-im-stammbaum-nach-lukas"],
  ]);
  assert.deepEqual(verseLinks("vulgata", "luk", 3, 33)[1], ["Aram", "tipnr-H7410G"]);
});

test("1. Makkabäer 6,55 benennt Philippus und zwei aufeinanderfolgende Könige namens Antiochus", () => {
  for (const edition of ["menge", "vulgata", "septuaginta"]) {
    const ids = verseLinks(edition, "1ma", 6, 55).map(([, id]) => id);
    assert.ok(ids.includes("zus-philippus-vertrauter-des-epiphanes"), edition);
    assert.deepEqual(ids.filter((id) => id.startsWith("zus-antiochus-")),
      ["zus-antiochus-iv-epiphanes", "zus-antiochus-v-eupator"]);
  }
});

test("Die beiden genannten Marias am Kreuz haben in jeder Ausgabe des Johannesevangeliums verschiedene Ziele", () => {
  for (const edition of ["luther", "menge", "vulgata"]) {
    const named = verseLinks(edition, "joh", 19, 25).filter(([text]) => text.startsWith("Maria"));
    assert.deepEqual(named.map(([, id]) => id), [mariaKlopas, mariaMagdalena], edition);
  }
});

test("Sergius Paulus und der mit ihm sprechende Saulus erhalten verschiedene Dossiers", () => {
  assert.deepEqual(verseLinks("luther", "act", 13, 7), [
    ["Sergius Paulus", "tipnr-G4588"],
    ["Barnabas", "tipnr-G0921G"],
    ["Saulus", "tipnr-G3972G"],
  ]);
});

test("Luther unterscheidet Jesus von Nazareth von seinem in Lukas genannten Vorfahren", () => {
  assert.deepEqual(verseLinks("luther", "mat", 8, 7), [["Jesus", "tipnr-G2424G"]]);
  const ancestor = verseLinks("luther", "luk", 3, 29).find(([name]) => name === "Jesus");
  assert.deepEqual(ancestor, ["Jesus", "tipnr-G2424K"]);
});

test("Gleichnamige Personen und Orte im selben Vers lassen sich unterscheiden", () => {
  const haran = verseLinks("luther", "gen", 11, 31)
    .filter(([name]) => name.startsWith("Haran"));
  assert.deepEqual(haran, [["Harans", "tipnr-H2039G"]]);
  const gilead = verseLinks("luther", "jos", 17, 1)
    .filter(([name]) => name.startsWith("Gilead"));
  assert.deepEqual(gilead, [["Gileads", "tipnr-H1568H"]]);
  assert.ok(!(luther["gen.49.7"] ?? []).some(([, , id]) => id === "tipnr-H3478"));
});

test("Zwei gleichnamige Könige im selben Satz und eine deutsche Genitivform behalten ihre Ziele", () => {
  const kings = verseLinks("luther", "2ki", 8, 25).filter(([name]) => name === "Jorams");
  assert.deepEqual(kings, [["Jorams", "tipnr-H3141H"], ["Jorams", "tipnr-H3088G"]]);
  assert.ok(verseLinks("luther", "exo", 18, 1).some(
    ([name, id]) => name === "Mose's" && id === "tipnr-H4872"
  ));
});

test("Die ausgabenspezifischen Stammbaumvarianten behalten ihre einzelnen Identitäten", () => {
  const ancestry = verseLinks("menge", "luk", 3, 33);
  assert.ok(ancestry.some(([name, id]) => name === "Admin" && id === "red-admin-im-stammbaum-nach-lukas"));
  assert.ok(ancestry.some(([name, id]) => name === "Arni" && id === "red-arni-im-stammbaum-nach-lukas"));

  const kainan = (chapter, verse) => verseLinks("vulgata", "luk", chapter, verse)
    .find(([name]) => name === "Cainan");
  assert.deepEqual(kainan(3, 36), ["Cainan", "tipnr-G2536G"]);
  assert.deepEqual(kainan(3, 37), ["Cainan", "tipnr-H7018"]);
  const sameName = verseLinks("septuaginta", "gen", 10, 7).filter(([name]) => name === "Σαβὰ");
  assert.deepEqual(sameName.map(([, id]) => id), ["tipnr-H5434G", "tipnr-H7614G"]);
});

test("Ausgeschriebene Namen der Vulgata und der griechischen Heldenliste öffnen das eigene Dossier", () => {
  const beno = catalog.figuren.find(({ id }) => id === "tipnr-H1121B");
  assert.equal(beno.name, "Beno");
  assert.ok(beno.aliases.includes("Benno"));
  assert.ok(verseLinks("vulgata", "1ch", 24, 26).some(
    ([name, id]) => name === "Benno" && id === beno.id
  ));
  assert.ok(verseLinks("vulgata", "1ki", 4, 9).some(
    ([name, id]) => name === "Bendecar" && id === "tipnr-H1128"
  ));
  assert.ok(verseLinks("septuaginta", "2sa", 23, 8).some(
    ([name, id]) => name === "Ἀδινὼν" && id === "tipnr-H5722"
  ));
  assert.ok(!verseLinks("luther", "1ch", 24, 26).some(([, id]) => id === beno.id));
});

test("Beide Nennungen Bebais in den Rückkehrlisten unterscheiden Sippenahnherr und Vater", () => {
  for (const edition of ["luther", "menge", "vulgata", "septuaginta"]) {
    const links = verseLinks(edition, "ezr", 8, 11).map(([, id]) => id);
    assert.deepEqual(links, ["tipnr-H0893G", "tipnr-H2148R", "tipnr-H0893H"], edition);
  }
  assert.deepEqual(verseLinks("septuaginta", "1es", 8, 37).map(([, id]) => id),
    ["tipnr-H0893G", "tipnr-H2148R", "tipnr-H0893H"]);
});

test("Esras Rückkehrer öffnen aus den Parallelfassungen ihre gemeinsamen Dossiers", () => {
  for (const edition of ["luther", "menge", "vulgata", "septuaginta"]) {
    assert.ok(verseLinks(edition, "ezr", 8, 8).some(([, id]) => id === "tipnr-H2069N"), edition);
    assert.ok(verseLinks(edition, "ezr", 10, 2).some(([, id]) => id === "tipnr-H7935L"), edition);
  }
  assert.ok(verseLinks("septuaginta", "1es", 8, 34).some(([, id]) => id === "tipnr-H2069N"));
  assert.ok(verseLinks("septuaginta", "1es", 8, 92).some(([, id]) => id === "tipnr-H7935L"));
});

test("Der Hohepriester bleibt von der neunten Priesterabteilung unterscheidbar", () => {
  assert.deepEqual(verseLinks("luther", "ezr", 10, 18).slice(0, 2), [
    ["Jesuas", "tipnr-H3091J"], ["Jozadaks", "tipnr-H3087"],
  ]);
  assert.deepEqual(verseLinks("luther", "1ch", 24, 11)[0], ["Jesua", "tipnr-H3442G"]);
  for (const edition of ["luther", "menge", "vulgata"]) {
    assert.ok(!verseLinks(edition, "neh", 3, 29).some(([, id]) => id === "tipnr-H7935L"));
    assert.ok(!verseLinks(edition, "ezr", 2, 36).some(([, id]) => ["tipnr-H3091J", "tipnr-H3442G"].includes(id)));
  }
});
