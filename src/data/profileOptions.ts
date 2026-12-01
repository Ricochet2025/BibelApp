import bookNames from "./bookNames.json";
import editionIndex from "./editions/index.json";
import type { ReadingSize } from "../theme";

export type ProfileOption = { value: string; label: string };
export const profileQuestions = {
  name: "Wie dürfen wir dich nennen?",
  goals: "Was führt dich hierher?",
  traditions: "Welche religiösen Traditionen sind dir nah?",
  scriptures: "Welche Bücher oder Schriften interessieren dich?",
  size: "Welche Schriftgröße liest du am liebsten?",
  source: "Wie hast du uns gefunden?",
};

export const goalOptions: ProfileOption[] = [
  { value: "whole-bible", label: "Die ganze Bibel entdecken" },
  { value: "study", label: "Die Bibel genauer studieren" },
  { value: "daily", label: "Die Bibel im Alltag lesen" },
  { value: "search", label: "Eine bestimmte Bibelstelle finden" },
  { value: "comfort", label: "Trost und Orientierung finden" },
  { value: "chat", label: "Fragen im Bibelchat besprechen" },
  { value: "perspectives", label: "Verschiedene Sichtweisen kennenlernen" },
  { value: "prayer", label: "Worte für mein Gebet finden" },
];

export const traditionOptions: ProfileOption[] = [
  { value: "catholic", label: "Katholisch" },
  { value: "protestant", label: "Evangelisch" },
  { value: "orthodox", label: "Orthodox" },
  { value: "free-church", label: "Freikirchlich" },
  { value: "anglican", label: "Anglikanisch" },
  { value: "jewish", label: "Jüdisch" },
  { value: "other", label: "Eine andere Tradition" },
  { value: "unaligned", label: "Keine feste Zugehörigkeit" },
];

export const scriptureGroups: ProfileOption[] = [
  { value: "group:all", label: "Die ganze Bibel" },
  { value: "group:old", label: "Altes Testament" },
  { value: "group:new", label: "Neues Testament" },
  { value: "group:torah", label: "Tora · Fünf Bücher Mose" },
  { value: "group:wisdom", label: "Psalmen und Weisheitsschriften" },
  { value: "group:prophets", label: "Prophetenbücher" },
  { value: "group:gospels", label: "Evangelien" },
  { value: "group:letters", label: "Briefe des Neuen Testaments" },
  { value: "group:additional", label: "Deuterokanonische und weitere Schriften" },
];

const editionLabels = {
  menge: "Menge 1939",
  vulgata: "Vulgata (Latein)",
  septuaginta: "Septuaginta (Altgriechisch)",
} as const;

const extraAliases: Record<string, string> = {
  tob: "Tobias Tob", jdt: "Judith", wis: "Weisheit Salomos Buch der Weisheit Sapientia",
  sir: "Jesus Sirach Ecclesiasticus Ben Sira", lje: "Brief Jeremias", esg: "Esther Zusätze",
  addest: "Esther Zusätze zum Buch Ester", adddan: "Zusätze zum Buch Daniel",
  dag: "Daniel Zusätze", sus: "Susanna im Bade", bel: "Bel zu Babel", "1es": "Erstes Esdrasbuch Esra",
  man: "Gebet des Manasses",
};

export type ScriptureOption = ProfileOption & { aliases: string; edition: string };
const catalogOptions = new Map<string, ScriptureOption>();
for (const [id, [label, aliases]] of Object.entries(bookNames)) {
  catalogOptions.set(id, { value: "book:" + id, label, aliases, edition: "Lutherbibel 1912" });
}
// Build the choices from the same edition index as the reader so an empty
// source book or an added translation cannot be advertised incorrectly.
for (const edition of Object.keys(editionLabels) as (keyof typeof editionLabels)[]) {
  for (const book of editionIndex[edition]) {
    const current = catalogOptions.get(book.id);
    if (current) current.edition += " · " + editionLabels[edition];
    else catalogOptions.set(book.id, {
      value: "book:" + book.id, label: book.name,
      aliases: extraAliases[book.id] ?? "", edition: editionLabels[edition],
    });
  }
}
export const scriptureBooks = Array.from(catalogOptions.values());

const lutherIds = Object.keys(bookNames);
const ntStart = lutherIds.indexOf("mat");
const lutherGroups: Record<string, string[]> = {
  "group:all": lutherIds,
  "group:old": lutherIds.slice(0, ntStart),
  "group:new": lutherIds.slice(ntStart),
  "group:torah": ["gen", "exo", "lev", "num", "deu"],
  "group:wisdom": ["job", "psa", "pro", "ecc", "sol"],
  "group:prophets": lutherIds.slice(lutherIds.indexOf("isa"), ntStart),
  "group:gospels": ["mat", "mar", "luk", "joh"],
  "group:letters": lutherIds.slice(lutherIds.indexOf("rom"), lutherIds.indexOf("rev")),
};

export function preferredVerseBooks(values: readonly string[]): Set<string> {
  const preferred = new Set<string>();
  for (const id of values) {
    for (const bookId of lutherGroups[id] ?? []) preferred.add(bookId);
    if (id.startsWith("book:") && lutherIds.includes(id.slice(5))) preferred.add(id.slice(5));
  }
  return preferred;
}

export function hasAdditionalScriptureInterest(values: readonly string[]) {
  return values.some((value) => value === "group:additional" ||
    (value.startsWith("book:") && catalogOptions.has(value.slice(5)) && !lutherIds.includes(value.slice(5))));
}

export const sourceOptions = ["Empfehlung", "Gemeinde oder Kirche", "App Store oder Google Play", "Social Media", "Websuche", "Sonstiges"];
export const sizeOptions: { value: ReadingSize; label: string }[] = [
  { value: "small", label: "Klein" }, { value: "medium", label: "Mittel" }, { value: "large", label: "Groß" },
];
