const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// Bundle only the public text and coordinates of passages in the Today catalogue.
// WidgetKit runs the very same local-date selector as the app using JavaScriptCore.
function makeWidgetCalendar(root, scheme, artwork = require("./artwork.cjs").widgetArtwork(root).ids) {
  const data = path.join(root, "src/data");
  const read = name => JSON.parse(fs.readFileSync(path.join(data, name), "utf8"));
  const names = read("bookNames.json");
  const bible = read("luther1912.json");
  const ids = Object.keys(read("todayReadingCatalog.json").readings);
  const readings = {};
  for (const id of ids) {
    const [book, chapter, range] = id.split(".");
    const [first, last = first] = range.split("-").map(Number);
    const verses = bible[book]?.[Number(chapter) - 1]?.slice(first - 1, last);
    if (verses?.length !== last - first + 1 || verses.some(text => !text)) {
      throw new Error("Unvollständige Widget-Lesung " + id);
    }
    const name = book === "psa" ? "Psalm" : names[book][0];
    const ref = name + " " + chapter + "," + first + (last > first ? "–" + last : "");
    const url = scheme + ":///reader?bookId=" + book + "&chapter=" + chapter + "&verse=" + first
      + (last > first ? "&endVerse=" + last : "");
    readings[id] = { ref, url, image: artwork[id], text: verses.join(" ") };
  }

  const rules = ts.transpileModule(fs.readFileSync(path.join(data, "todayCalendarRules.ts"), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 },
  }).outputText;
  return `var verseForDay = (function () {
    var exports = {};
    ${rules}
    var readings = ${JSON.stringify(readings)};
    var select = exports.createDailySelector(Object.keys(readings));
    return function (year, month, day, calendar) {
      return readings[select(new Date(year, month - 1, day, 12), calendar).id];
    };
  })();\n`;
}

module.exports = { makeWidgetCalendar };
