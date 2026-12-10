const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const test = require("node:test");
const ts = require("typescript");

function storeFixture() {
  const name = require.resolve("../src/lib/purchases.ts");
  const mod = new Module(name);
  const items = new Map(), pending = new Map();
  const native = { Platform: { OS: "ios" }, NativeModules: { RNPurchases: {} } };
  const sdk = {
    isConfigured: async () => true,
    INTRO_ELIGIBILITY_STATUS: { INTRO_ELIGIBILITY_STATUS_ELIGIBLE: 2 },
  };
  const notifications = {
    SchedulableTriggerInputTypes: { DATE: "date" },
    getAllScheduledNotificationsAsync: async () => [...pending.values()],
    getPermissionsAsync: async () => ({ granted: true, canAskAgain: false }),
    scheduleNotificationAsync: async req => { pending.set(req.identifier, req); return req.identifier; },
    cancelScheduledNotificationAsync: async id => { pending.delete(id); },
  };
  const modules = {
    react: {}, "react-native": native, "react-native-purchases": sdk, "expo-notifications": notifications,
    "@react-native-async-storage/async-storage": { getItem: async key => items.get(key), setItem: async (key, value) => items.set(key, value) },
  };
  mod.require = id => { assert.ok(id in modules, id); return modules[id]; };
  mod._compile(ts.transpileModule(fs.readFileSync(name, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText, name);
  return { store: mod.exports, sdk, native, pending, notifications };
}

test("Tarife verwenden nur Store-Angebote und nur bestätigte kostenlose Probezeiten", async () => {
  const { store, sdk, native } = storeFixture();
  sdk.getOfferings = async () => ({ current: null });
  assert.deepEqual(await store.loadStorePlans(), []);
  const product = { identifier: "monthly", subscriptionPeriod: "P1M", priceString: "4,49 €",
    introPrice: { price: 0, cycles: 1, periodNumberOfUnits: 2, periodUnit: "WEEK" } };
  sdk.getOfferings = async () => ({ current: { monthly: { product }, annual: null } });
  sdk.checkTrialOrIntroductoryPriceEligibility = async () => ({ monthly: { status: 2 } });
  const [result] = await store.loadStorePlans();
  assert.equal(result.pkg.product.priceString, "4,49 €");
  assert.equal(result.trial, "2 Wochen");
  sdk.checkTrialOrIntroductoryPriceEligibility = async () => { throw Error("offline"); };
  assert.equal((await store.loadStorePlans())[0].trial, null);
  sdk.checkTrialOrIntroductoryPriceEligibility = async () => ({ monthly: { status: 1 } });
  assert.equal((await store.loadStorePlans())[0].trial, null);
  native.Platform.OS = "web";
  await assert.rejects(store.getPurchaseSdk());
});

test("Wiederherstellung prüft aktive Abo-Berechtigungen; einzelne Lichtpunktekäufe zählen nicht", async () => {
  const { store, sdk } = storeFixture();
  const entry = { identifier: "membership", isActive: true, productIdentifier: "annual", verification: "VERIFIED" };
  const info = { requestDate: new Date().toISOString(), activeSubscriptions: ["annual"], entitlements: {
    verification: "VERIFIED", active: { coins: { ...entry, productIdentifier: "coins" }, membership: entry },
  } };
  sdk.restorePurchases = async () => info;
  assert.equal((await store.restoreMembership()).productIdentifier, "annual");
  assert.equal(store.subscriptionEntitlement(info, "monthly"), null);
  assert.equal(store.subscriptionEntitlement({ ...info, activeSubscriptions: ["other"] }), null);
  assert.equal(store.subscriptionEntitlement({ ...info, entitlements: { ...info.entitlements, verification: "FAILED" } }), null);
});

test("Probe-Erinnerung folgt dem bestätigten, sich verlängernden Abo; Aktualisierung und Widerruf ersetzen den Termin", async () => {
  const { store, pending, notifications } = storeFixture();
  let stamp = Date.now();
  const day = 86400000;
  const entry = { identifier: "membership", productIdentifier: "annual", isActive: true, willRenew: true, periodType: "TRIAL", expirationDateMillis: stamp + 7 * day };
  const deliver = change => store.receiveStoreCustomer({ requestDate: new Date(++stamp).toISOString(),
    activeSubscriptions: ["annual"], entitlements: { active: { membership: { ...entry, ...change } } } });
  await store.setTrialReminderPreference(true);
  assert.equal(pending.size, 0);
  deliver({});
  await store.setTrialReminderPreference(true);
  assert.equal(pending.size, 1);
  assert.equal([...pending.values()][0].trigger.date.getTime(), entry.expirationDateMillis - day);
  deliver({ expirationDateMillis: entry.expirationDateMillis + day });
  await store.setTrialReminderPreference(true);
  assert.equal(pending.size, 1);
  assert.equal([...pending.values()][0].trigger.date.getTime(), entry.expirationDateMillis);
  deliver({ willRenew: false });
  await store.setTrialReminderPreference(true);
  assert.equal(pending.size, 0);
  deliver({});
  notifications.getPermissionsAsync = async () => ({ granted: false, canAskAgain: false });
  assert.match(await store.setTrialReminderPreference(true), /Mitteilungen/);
  assert.equal(pending.size, 0);
  notifications.getPermissionsAsync = async () => ({ granted: true });
  await store.setTrialReminderPreference(true);
  await store.setTrialReminderPreference(false);
  assert.equal(pending.size, 0);
});

test("Kauf, ausstehende Berechtigung und Abbruch bleiben unterscheidbar, aktives Abo wird nicht erneut gekauft", async () => {
  const { store, sdk } = storeFixture();
  const plan = { pkg: { product: { identifier: "monthly" } }, period: "monthly", trial: null };
  const makeInfo = (activeSubscriptions, active) => ({ requestDate: new Date().toISOString(), activeSubscriptions, entitlements: { active } });
  const empty = makeInfo([], {});
  const missing = makeInfo(["monthly"], {});
  const entitled = makeInfo(["monthly"], { membership: { identifier: "membership", isActive: true, productIdentifier: "monthly", periodType: "NORMAL" } });
  let calls = 0;
  sdk.getCustomerInfo = async () => empty;
  sdk.purchasePackage = async chosen => { ++calls; assert.equal(chosen, plan.pkg); return { customerInfo: missing }; };
  assert.equal((await store.buySubscription(plan, [plan], false)).pending, true);
  assert.equal(calls, 1);
  sdk.getCustomerInfo = async () => missing;
  assert.equal((await store.buySubscription(plan, [plan], false)).pending, true);
  assert.equal(calls, 1);
  sdk.getCustomerInfo = async () => empty;
  sdk.purchasePackage = async () => { ++calls; return { customerInfo: entitled }; };
  assert.equal((await store.buySubscription(plan, [plan], false)).pending, false);
  assert.equal(calls, 2);
  sdk.getCustomerInfo = async () => entitled;
  assert.equal((await store.buySubscription(plan, [plan], false)).pending, false);
  assert.equal(calls, 2);
  sdk.getCustomerInfo = async () => ({ ...empty, entitlements: { active: {}, verification: "FAILED" } });
  await assert.rejects(store.buySubscription(plan, [plan], false), /verifiziert/);
  assert.equal(calls, 2);
  sdk.getCustomerInfo = async () => empty;
  for (const [code, message] of [["1", /abgebrochen/], ["20", /wartet/]]) {
    sdk.purchasePackage = async () => { throw Object.assign(Error(), { code }); };
    await assert.rejects(store.buySubscription(plan, [plan], false), err => message.test(store.purchaseFailure(err)));
  }
});
