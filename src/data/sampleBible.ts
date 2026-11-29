import { Book } from "../types/bible";

/**
 * Platzhalter-Bibeltext für die MVP-Entwicklung.
 * In Phase 2 wird dies durch eine vollständige Bibelübersetzung
 * (z. B. über API.Bible oder eine gebündelte SQLite/JSON-Datenbank) ersetzt.
 */
export const sampleBible: Book[] = [
  {
    id: "gen",
    name: "Genesis",
    testament: "AT",
    chapters: [
      {
        chapter: 1,
        verses: [
          { verse: 1, text: "Am Anfang schuf Gott Himmel und Erde." },
          {
            verse: 2,
            text: "Und die Erde war wüst und leer, und es war finster auf der Tiefe; und der Geist Gottes schwebte auf dem Wasser.",
          },
          {
            verse: 3,
            text: "Und Gott sprach: Es werde Licht! Und es wurde Licht.",
          },
        ],
      },
    ],
  },
  {
    id: "psa",
    name: "Psalmen",
    testament: "AT",
    chapters: [
      {
        chapter: 23,
        verses: [
          { verse: 1, text: "Der Herr ist mein Hirte, mir wird nichts mangeln." },
          {
            verse: 2,
            text: "Er weidet mich auf einer grünen Aue und führet mich zum frischen Wasser.",
          },
          { verse: 3, text: "Er erquicket meine Seele." },
          {
            verse: 4,
            text: "Und ob ich schon wanderte im finstern Tal, fürchte ich mich nicht.",
          },
        ],
      },
    ],
  },
  {
    id: "joh",
    name: "Johannes",
    testament: "NT",
    chapters: [
      {
        chapter: 3,
        verses: [
          {
            verse: 16,
            text: "Denn also hat Gott die Welt geliebt, dass er seinen eingeborenen Sohn gab, auf dass alle, die an ihn glauben, nicht verloren werden, sondern das ewige Leben haben.",
          },
          {
            verse: 17,
            text: "Denn Gott hat seinen Sohn nicht in die Welt gesandt, dass er die Welt richte, sondern dass die Welt durch ihn gerettet werde.",
          },
        ],
      },
    ],
  },
];
