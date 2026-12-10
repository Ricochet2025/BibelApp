// Run the app's artwork selector at prebuild time with local asset paths in place of Metro handles.
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

function widgetArtwork(root) {
  const cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file);
    const mod = new Module(file);
    const resolve = Module.createRequire(file);
    mod.require = (name) => {
      if (/\.(png|webp|jpg)$/.test(name)) return resolve.resolve(name);
      if (name.startsWith(".") && fs.existsSync(path.resolve(path.dirname(file), name + ".ts"))) {
        return load(path.resolve(path.dirname(file), name + ".ts"));
      }
      return resolve(name);
    };
    mod._compile(
      ts.transpileModule(fs.readFileSync(file, "utf8"), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2020,
          esModuleInterop: true,
        },
      }).outputText,
      file,
    );
    cache.set(file, mod.exports);
    return mod.exports;
  }
  const data = path.join(root, "src/data");
  const { artworkForReading } = load(path.join(data, "classicArtwork.ts"));
  const { classicImageFiles } = load(path.join(data, "classicImageFiles.ts"));
  const files = new Map(),
    ids = {};
  for (const id of Object.keys(require(path.join(data, "todayReadingCatalog.json")).readings)) {
    const [bookId, chapter, range] = id.split(".");
    const [verse, last = verse] = range.split("-").map(Number);
    const art = artworkForReading({ bookId, chapter: Number(chapter), verse }, last);
    const file =
      classicImageFiles[art.id]?.thumbnail?.source ?? path.join(__dirname, "crops", art.id + ".jpg");
    const name = art.id + path.extname(file);
    if (!fs.existsSync(file)) throw Error("Widget-Bildausschnitt fehlt: " + id + " / " + file);
    files.set(name, file);
    ids[id] = name;
  }
  return { ids, files };
}
module.exports = { widgetArtwork };
