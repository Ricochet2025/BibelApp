// Exercise the app's TypeScript storage module with controllable device I/O.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { randomUUID } = require("node:crypto");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");

function installation(disk, transport, entry = "profile.ts") {
  const modules = new Map();
  class ApiError extends Error {
    constructor(status, version) { super(); this.status = status; this.version = version; }
  }
  const mocks = {
    react: { useSyncExternalStore: (_subscribe, snapshot) => snapshot(), useEffect: () => {} },
    "react-native": { Platform: { OS: "ios" }, AppState: { addEventListener: () => {}, currentState: "active" } },
    expo: { uuid: { v4: randomUUID } },
    "@react-native-async-storage/async-storage": {
      getItem: async (key) => disk.get(key) || null, setItem: async (key, value) => { disk.set(key, value); },
      removeItem: async (key) => { disk.delete(key); },
    },
    "./api": { ApiError, newDeviceRequestId: randomUUID, apiRequest: (...args) => transport(...args, ApiError) },
  };
  function load(file) {
    if (modules.has(file)) return modules.get(file);
    const instance = new Module(file);
    instance.require = (id) => {
      if (Object.hasOwn(mocks, id)) return mocks[id];
      const target = path.resolve(path.dirname(file), id);
      return id.endsWith(".json") ? require(target) : load(target + ".ts");
    };
    instance._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText, file);
    modules.set(file, instance.exports);
    return instance.exports;
  }
  return load(path.join(root, "src/lib", entry));
}

test("Entwurf setzt Antworten und Navigation fort, der Abschluss vergibt keine Freigaben", async () => {
  const disk = new Map(), offline = () => { throw Error("Unerwarteter Netzwerkzugriff"); };
  const first = installation(disk, offline, "onboardingDraft.ts");
  assert.equal((await first.getOnboardingDraft()).step, "welcome");
  first.updateDraftData({ name: "Emma", translation: "schlachter1951", faithExperience: "curious",
    strugglingWith: ["anxiety"], goals: ["study", "community"], planPreference: "monthly" });
  first.setDraftStep("interests");
  first.setDraftStep("goals");
  await first.retryOnboardingDraft();
  const next = installation(disk, offline, "onboardingDraft.ts");
  const restored = await next.getOnboardingDraft();
  assert.equal(restored.step, "goals");
  assert.equal(restored.data.planPreference, "monthly");
  assert.equal(restored.data.name, "Emma");
  await assert.rejects(next.completeOnboardingDraft());
  assert.equal(disk.has("onboarding_profile"), false);
  next.updateDraftData({ demoListened: true });
  next.setDraftStep("paywall-plans");
  await Promise.all([next.completeOnboardingDraft(), next.completeOnboardingDraft()]);
  assert.equal(disk.has("onboarding_draft_v1"), false);
  const profile = await installation(disk, offline).getOnboardingProfile();
  assert.equal(profile.translation, "schlachter1951");
  assert.deepEqual(profile.strugglingWith, ["anxiety"]);
  assert.equal(profile.faithExperience, "curious");
  assert.deepEqual(profile.goals, ["study", "community"]);
  assert.equal(profile.chatConsent || profile.profileSyncEnabled || profile.religiousDataConsent, false);
  assert.equal(Object.hasOwn(profile, "demoListened"), false);
  const saved = disk.get("onboarding_profile");
  const stale = installation(disk, offline, "onboardingDraft.ts");
  await stale.getOnboardingDraft();
  stale.updateDraftData({ name: "Anderer Entwurf", demoListened: true });
  await stale.completeOnboardingDraft();
  assert.equal(disk.get("onboarding_profile"), saved);
});

test("Lese- und Schreibfehler am Entwurf lassen sich ohne Verlust der letzten Antwort wiederholen", async () => {
  class UnavailableDisk extends Map {
    get(key) { if (this.failing) throw Error("Speicherfehler"); return super.get(key); }
    set(key, value) { if (this.failing) throw Error("Speicherfehler"); return super.set(key, value); }
  }
  const disk = new UnavailableDisk();
  const draft = installation(disk, () => {}, "onboardingDraft.ts");
  disk.failing = true;
  await assert.rejects(draft.getOnboardingDraft());
  assert.equal(draft.getDraftState().draft, null);
  disk.failing = false;
  await draft.retryOnboardingDraft();
  disk.failing = true;
  draft.updateDraftData({ name: "Lea" });
  await assert.rejects(draft.retryOnboardingDraft());
  assert.ok(draft.getDraftState().error);
  disk.failing = false;
  await draft.retryOnboardingDraft();
  assert.equal(draft.getDraftState().error, "");
  const restarted = installation(disk, () => {}, "onboardingDraft.ts");
  assert.equal((await restarted.getOnboardingDraft()).data.name, "Lea");
});

test("Alte Profile, parallele lokale Änderungen und getrennte Freigaben", async () => {
  const disk = new Map([["onboarding_profile", JSON.stringify({ name: "Anna", textSize: "small",
    denomination: "Katholisch", religiousDataConsent: true, goals: ["Kapitel lesen", "altes Ziel"] })]]);
  const sent = [];
  let fields = {}, version = 0;
  let offline = false;
  const device = installation(disk, async (_path, method, body, token, ApiError) => {
    sent.push({ method, body, token });
    if (offline) throw Error("offline");
    if (method === "DELETE") return;
    if (method === "PATCH") {
      if (version !== body.expectedVersion) throw new ApiError(409, version);
      fields = { ...fields, ...body.changes }; version++;
    }
    return { version, profile: fields };
  });
  const old = await device.getOnboardingProfile();
  assert.equal(old.profileSyncEnabled, false);
  assert.equal(old.appearance, "system");
  assert.equal(old.calendar, "western");
  assert.deepEqual(old.traditions, ["catholic"]);
  assert.deepEqual(old.goals, ["daily", "altes Ziel"]);
  await Promise.all([device.updateOnboardingProfile({ name: "Eva" }), device.updateOnboardingProfile({ textSize: "large" })]);
  assert.equal(device.useProfile().name, "Eva");
  assert.equal(device.useProfile().textSize, "large");
  assert.equal(sent.length, 0);

  await device.updateOnboardingProfile({ calendar: "none", appearance: "dark" });
  assert.equal((await installation(new Map(disk), () => {}).getOnboardingProfile()).appearance, "dark");
  assert.equal(sent.length, 0);
  await device.updateOnboardingProfile({ profileSyncEnabled: true, scriptureInterests: ["group:torah"],
    faithExperience: "curious", strugglingWith: ["anxiety"], gratefulFor: ["family"] });
  await device.retryProfileSync();
  assert.equal(device.useProfileSyncStatus(), "synced");
  const { body, token } = sent[0];
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.equal(body.changes.calendar, "none");
  assert.equal(Object.hasOwn(body.changes, "appearance"), false);
  for (const localField of ["faithExperience", "contentTypes", "strugglingWith", "gratefulFor", "habitHelper", "interests"]) {
    assert.equal(Object.hasOwn(body.changes, localField), false);
  }
  assert.deepEqual(body.changes.traditions, []);
  assert.deepEqual(body.changes.goals, ["daily"]);
  assert.equal(body.changes.name, "Eva");
  assert.ok(!JSON.stringify(body).includes("Katholisch"));
  await device.updateOnboardingProfile({ traditionsSyncEnabled: true });
  await device.retryProfileSync();
  assert.deepEqual(fields.traditions, ["catholic"]);

  // A concurrent server edit advances its revision. Only local dirty fields replay.
  fields.source = "Websuche"; fields.calendar = "orthodox"; version++;
  await device.updateOnboardingProfile({ textSize: "small" });
  await device.retryProfileSync();
  assert.equal(device.useProfile().source, "Websuche");
  assert.equal(device.useProfile().calendar, "orthodox");
  assert.equal(device.useProfile().appearance, "dark");
  delete fields.calendar; // Ein noch nicht migriertes Serverprofil liefert dieses Feld erst nach der nächsten Änderung.
  await device.retryProfileSync();
  assert.equal(device.useProfile().calendar, "orthodox");
  assert.equal(device.useProfile().textSize, "small");
  assert.deepEqual(device.useProfile().goals, ["daily", "altes Ziel"]);

  offline = true;
  await device.updateOnboardingProfile({ traditionsSyncEnabled: false });
  await device.retryProfileSync();
  assert.equal(device.useProfileSyncStatus(), "error");
  assert.deepEqual(JSON.parse(disk.get("onboarding_profile"))._sync.patch.traditions, []);
  offline = false;
  await device.retryProfileSync();
  assert.deepEqual(fields.traditions, []);
  assert.deepEqual(device.useProfile().traditions, ["catholic"]);
  await device.updateOnboardingProfile({ profileSyncEnabled: false });
  await device.retryProfileSync();
  assert.equal(sent.at(-1).method, "DELETE");
  assert.equal(device.useProfileSyncStatus(), "local");
  assert.ok(!disk.get("onboarding_profile").includes(token));
});

test("Abbruch nach Serverannahme, Neustart und Widerruf geben nie alte Daten frei", async () => {
  const disk = new Map();
  const firstCalls = [];
  let firstOffline = true;
  const first = installation(disk, async (...args) => { firstCalls.push(args); if (firstOffline) throw Error("abgebrochen"); });
  await first.updateOnboardingProfile({ name: "Test", profileSyncEnabled: true });
  await first.retryProfileSync();
  const snapshot = new Map(disk);
  // Stop using the first installation, without changing the saved crash snapshot.
  firstOffline = false;
  await first.updateOnboardingProfile({ profileSyncEnabled: false });
  await first.retryProfileSync();
  const secondCalls = [];
  let previous = firstCalls[0][2].changes;
  const recovered = installation(snapshot, async (_p, method, body, key) => {
    secondCalls.push({ method, body, key });
    if (method === "PATCH") previous = { ...previous, ...body.changes };
    return method === "DELETE" ? undefined : { version: 1, profile: previous };
  });
  await recovered.getOnboardingProfile();
  await recovered.retryProfileSync();
  assert.equal(firstCalls[0][2].operationId, secondCalls[0].body.operationId);
  assert.equal(firstCalls[0][3], secondCalls[0].key);
  await recovered.updateOnboardingProfile({ profileSyncEnabled: false });
  await recovered.retryProfileSync();
  assert.equal(secondCalls.at(-1).method, "DELETE");
});

test("Chatfreigabe und Sichtweisen bleiben lokal, überstehen Neustarts und sind widerrufbar", async () => {
  const disk = new Map([["onboarding_profile", JSON.stringify({ traditions: ["catholic"] })]]);
  const noSync = () => { throw new Error("Unerwarteter Profilabgleich"); };
  const first = installation(disk, noSync);
  const old = await first.getOnboardingProfile();
  assert.equal(old.chatConsent, false);
  assert.deepEqual(old.chatPerspectives, []);
  await first.updateOnboardingProfile({ chatConsent: true, chatPerspectives: ["orthodox"] });
  const next = installation(disk, noSync);
  assert.deepEqual((await next.getOnboardingProfile()).chatPerspectives, ["orthodox"]);
  await next.updateOnboardingProfile({ chatConsent: false });
  const revoked = await installation(disk, noSync).getOnboardingProfile();
  assert.equal(revoked.chatConsent, false);
  assert.deepEqual(revoked.chatPerspectives, []);
  assert.deepEqual(revoked.traditions, ["catholic"]);
});
