const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

function mockDevice(file, disk, extra = {}) {
  const name = path.resolve(__dirname, "../src/lib", file);
  const mod = new Module(name);
  const modules = {
    react: { useEffect() {}, useSyncExternalStore: (_, snapshot) => snapshot() },
    "react-native": { Platform: { OS: "ios" } },
    "expo-router": {},
    "@react-native-async-storage/async-storage": {
      getItem: async key => disk.get(key) ?? null,
      setItem: async (key, value) => disk.set(key, value),
    },
    ...extra,
  };
  mod.require = id => { assert.ok(id in modules, id); return modules[id]; };
  mod._compile(ts.transpileModule(fs.readFileSync(name, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText, name);
  return mod.exports;
}

test("Journal erhält parallele Einträge, pausiert Kategorien und behält erworbene Abzeichen", async () => {
  const disk = new Map(), journal = mockDevice("journal.ts", disk);
  await Promise.all([journal.addEntry("lesson", "psalm", "Psalm 23"), journal.addEntry("lesson", "psalm", "Psalm 23"),
    journal.addEntry("chat", "one", "Bibelchat genutzt")]);
  await journal.toggleJournalGroup("chat");
  await journal.addEntry("chat", "two", "Bibelchat genutzt");
  assert.equal(journal.useJournal().entries.length, 2);
  const lesson = journal.useJournal().entries.find(e => e.kind === "lesson");
  await journal.forgetEntry(lesson.id);
  assert.equal(journal.useJournal().awards.lesson, lesson.day);
  const restarted = mockDevice("journal.ts",disk);
  await restarted.addEntry("note", "note", "Gedanke", "Mein Text");
  assert.equal(restarted.useJournal().entries.length, 2);
  assert.deepEqual(restarted.useJournal().paused, ["chat"]);
});

test("Gerätezeitpläne ersetzen Termine je Kategorie und lassen sich ohne Berechtigung ausschalten", async () => {
  const disk = new Map(), scheduled = new Map();
  let granted = true, failDay;
  const local = {
    SchedulableTriggerInputTypes:{WEEKLY:"weekly"},
    getPermissionsAsync: async () => ({ granted, canAskAgain: false }),
    getAllScheduledNotificationsAsync: async () => Array.from(scheduled.values()),
    scheduleNotificationAsync: async request => {
      if(request.trigger.weekday === failDay) throw Error("Fehler beim Einrichten");
      scheduled.set(request.identifier,request);return request.identifier;
    },
    cancelScheduledNotificationAsync: async id => scheduled.delete(id),
  };
  const reminders = mockDevice("reminders.ts",disk,{"expo-notifications":local});
  const first = {enabled:true,days:[1,5],time:"08:00"};
  await reminders.setReminder("devotion",first);
  await reminders.setReminder("devotion",first);
  await reminders.setReminder("verse",{...first,days:[0]});
  assert.equal(scheduled.size,3);
  assert.deepEqual([...scheduled.values()].map(r=>r.trigger.weekday),[2,6,1]);
  failDay=3;
  await assert.rejects(reminders.setReminder("devotion",{...first,days:[1,2],time:"10:00"}));
  assert.deepEqual(await reminders.getReminder("devotion"),first);
  assert.equal(scheduled.size,3);
  failDay=undefined;
  await reminders.setReminder("devotion",{...first,days:[2],time:"09:30"});
  assert.equal(scheduled.size,2);
  granted=false;
  await assert.rejects(reminders.setReminder("devotion",first));
  await reminders.setReminder("devotion",{...first,enabled:false});
  assert.equal(scheduled.size,1);
  assert.equal([...scheduled.values()][0].content.data.bibelReminder,"verse");
});
