import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";
import { AppState, NativeModules, Platform } from "react-native";
import type Purchases from "react-native-purchases";
import type { CustomerInfo, PurchasesEntitlementInfo, PurchasesPackage } from "react-native-purchases";

// Public iOS SDK key of the Bibel-App RevenueCat project.
const iosKey = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || "appl_dzqurmqLMLfBhNRNrdPnvtGEoRX";
const entitlementId = process.env.EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID;
const reminderKey = "subscription/trial-reminder";
const notificationId = "bibel-abo-probezeit";
let configuring: Promise<typeof Purchases> | undefined;
export function canUseStore() {
  return Platform.OS === "ios" && Boolean(NativeModules.RNPurchases);
}

export async function getPurchaseSdk(): Promise<typeof Purchases> {
  if (!canUseStore()) throw new Error("Käufe sind in der iOS-App über den App Store verfügbar.");
  if (!configuring) {
    configuring = import("react-native-purchases").then(async ({ default: sdk }) => {
      if (!(await sdk.isConfigured())) {
        sdk.configure({ apiKey: iosKey, entitlementVerificationMode: sdk.ENTITLEMENT_VERIFICATION_MODE.INFORMATIONAL });
      }
      return sdk;
    }).catch((error) => { configuring = undefined; throw error; });
  }
  return configuring;
}

class UnverifiedReceipt extends Error {}
function verifyReceipt(info: CustomerInfo) {
  if (info.entitlements.verification === "FAILED" ||
      Object.values(info.entitlements.active).some(value => value.verification === "FAILED")) {
    throw new UnverifiedReceipt("Der Abo-Status konnte nicht verifiziert werden. Prüfe deinen Status über „Käufe wiederherstellen“.");
  }
}

export function subscriptionEntitlement(info: CustomerInfo, productId?: string): PurchasesEntitlementInfo | null {
  if (info.entitlements.verification === "FAILED") return null;
  return Object.values(info.entitlements.active).find((value) =>
    value.isActive && value.verification !== "FAILED" &&
    (!entitlementId || value.identifier === entitlementId) &&
    info.activeSubscriptions.includes(value.productIdentifier) && (!productId || value.productIdentifier === productId)
  ) ?? null;
}

let customer: CustomerInfo | null = null;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function useStoreCustomer() {
  return useSyncExternalStore(subscribe, () => customer, () => null);
}

const day = 24 * 60 * 60 * 1000;
let reminderWork = Promise.resolve("");
function syncReminder(work: () => Promise<string>): Promise<string> {
  const job = reminderWork.then(work);
  reminderWork = job.catch(() => "");
  return job;
}

export function trialReminderPreference() {
  return AsyncStorage.getItem(reminderKey).then(value => value === "1");
}

async function reconcileReminder(requestPermission: boolean) {
  const enabled = await trialReminderPreference();
  const notifications = await import("expo-notifications");
  const pending = (await notifications.getAllScheduledNotificationsAsync()).find(entry => entry.identifier === notificationId);
  const entitlement = customer && subscriptionEntitlement(customer);
  const ends = entitlement?.expirationDateMillis;
  const when = ends && ends - day;
  const eligible = enabled && entitlement?.willRenew && entitlement.periodType === "TRIAL" && when && when > Date.now();
  if (!eligible) {
    if (pending) await notifications.cancelScheduledNotificationAsync(notificationId);
    if (enabled && entitlement?.periodType === "TRIAL" && entitlement.willRenew && when && when <= Date.now()) {
      return "Das Probeende liegt weniger als einen Tag entfernt.";
    }
    return "";
  }
  let permission = await notifications.getPermissionsAsync();
  if (!permission.granted && requestPermission && permission.canAskAgain) permission = await notifications.requestPermissionsAsync();
  if (!permission.granted) {
    if (pending) await notifications.cancelScheduledNotificationAsync(notificationId);
    return "Erinnerung ausstehend: Erlaube Mitteilungen in den iPhone-Einstellungen.";
  }
  if (pending?.content.data?.trialEnd !== ends) {
    await notifications.scheduleNotificationAsync({
      identifier: notificationId,
      content: { title: "Deine Probezeit endet morgen", body: "Dein Abo kannst du im App Store verwalten.", data: { trialEnd: ends } },
      trigger: { type: notifications.SchedulableTriggerInputTypes.DATE, date: new Date(when) },
    });
  }
  return "Erinnerung für den Tag vor dem Probeende eingerichtet.";
}

async function rememberTrialPreference(enabled: boolean) {
  await syncReminder(async () => {
    await AsyncStorage.setItem(reminderKey, enabled ? "1" : "0");
    return "";
  });
}

export function setTrialReminderPreference(enabled: boolean) {
  return syncReminder(async () => {
    await AsyncStorage.setItem(reminderKey, enabled ? "1" : "0");
    return reconcileReminder(enabled);
  });
}

export function receiveStoreCustomer(info: CustomerInfo) {
  if (customer && Date.parse(customer.requestDate) > Date.parse(info.requestDate)) return;
  customer = info;
  listeners.forEach(listener => listener());
  void syncReminder(() => reconcileReminder(false)).catch(() => undefined);
}

export function usePurchaseUpdates() {
  useEffect(() => {
    if (!canUseStore()) return;
    let live = true;
    let sdk: typeof Purchases | undefined;
    function receive(info: CustomerInfo) { if (live) receiveStoreCustomer(info); }
    const refresh = () => { if (sdk) void sdk.getCustomerInfo().then(receive).catch(() => undefined); };
    void getPurchaseSdk().then(value => {
      if (!live) return;
      sdk = value;
      sdk.addCustomerInfoUpdateListener(receive);
      refresh();
    }).catch(() => undefined);
    const listener = AppState.addEventListener("change", state => { if (state === "active") refresh(); });
    return () => { live = false; listener.remove(); sdk?.removeCustomerInfoUpdateListener(receive); };
  }, []);
}

export type StorePlan = { period: "monthly" | "yearly"; pkg: PurchasesPackage; trial: string | null };
const units: Record<string, readonly [string, string]> = {
  DAY: ["Tag", "Tage"], WEEK: ["Woche", "Wochen"], MONTH: ["Monat", "Monate"], YEAR: ["Jahr", "Jahre"],
};
export async function loadStorePlans(): Promise<StorePlan[]> {
  const sdk = await getPurchaseSdk();
  const offering = (await sdk.getOfferings()).current;
  if (!offering) return [];
  const plans: StorePlan[] = [];
  if (offering.monthly?.product.subscriptionPeriod === "P1M") plans.push({ period: "monthly", pkg: offering.monthly, trial: null });
  if (offering.annual && ["P1Y", "P12M"].includes(offering.annual.product.subscriptionPeriod ?? "")) plans.push({ period: "yearly", pkg: offering.annual, trial: null });
  const trialProducts = plans.filter(plan => plan.pkg.product.introPrice?.price === 0);
  if (!trialProducts.length) return plans;
  const eligibility = await sdk.checkTrialOrIntroductoryPriceEligibility(trialProducts.map(plan => plan.pkg.product.identifier)).catch(() => ({}));
  for (const plan of trialProducts) {
    const product = plan.pkg.product;
    const entry = Object.entries(eligibility).find(([id]) => id === product.identifier)?.[1];
    if (entry?.status !== sdk.INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE || !product.introPrice) continue;
    const intro = product.introPrice;
    const number = intro.periodNumberOfUnits * intro.cycles;
    const unit = units[intro.periodUnit];
    if (Number.isInteger(number) && number > 0 && unit) plan.trial = `${number} ${unit[number === 1 ? 0 : 1]}`;
  }
  return plans;
}

export function purchaseFailure(error: unknown) {
  if (error instanceof UnverifiedReceipt) return error.message;
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  if (code === "1") return "Kauf abgebrochen.";
  if (code === "20") return "Der Kauf wartet auf die Bestätigung im App Store.";
  return "Der App Store konnte den Kauf nicht bestätigen. Prüfe deinen Kaufstatus über „Käufe wiederherstellen“.";
}

export async function restoreMembership() {
  const sdk = await getPurchaseSdk();
  const info = await sdk.restorePurchases();
  verifyReceipt(info);
  receiveStoreCustomer(info);
  return subscriptionEntitlement(info);
}

export async function buySubscription(plan: StorePlan, displayed: readonly StorePlan[], remind: boolean) {
  const sdk = await getPurchaseSdk();
  const existing = await sdk.getCustomerInfo();
  verifyReceipt(existing);
  if (subscriptionEntitlement(existing)) {
    receiveStoreCustomer(existing);
    return { pending: false, message: "Dein Abo ist bereits aktiv." };
  }
  if (displayed.some(item => existing.activeSubscriptions.includes(item.pkg.product.identifier))) {
    receiveStoreCustomer(existing);
    return { pending: true, message: "Für dieses Store-Konto läuft bereits ein Abo. Die Freigabe steht noch aus. Bitte verwende „Käufe wiederherstellen“." };
  }

  // Keep the user's choice across a restart while Apple's confirmation sheet is open.
  await rememberTrialPreference(remind).catch(() => undefined);
  const { customerInfo } = await sdk.purchasePackage(plan.pkg);
  receiveStoreCustomer(customerInfo);
  const membership = subscriptionEntitlement(customerInfo, plan.pkg.product.identifier);
  if (!membership) {
    return { pending: true, message: "Der App Store hat den Kauf zurückgemeldet. Die Abo-Freigabe steht noch aus. Bitte verwende „Käufe wiederherstellen“." };
  }
  let message = membership.periodType === "TRIAL" ? "Deine Probezeit ist aktiv." : "Dein Abo ist aktiv.";
  if (remind && membership.periodType === "TRIAL") {
    const status = await setTrialReminderPreference(true).catch(() =>
      "Die Erinnerung konnte nicht eingerichtet werden. Öffne dafür die Abo-Einstellungen im Profil.");
    if (status) message += " " + status;
  }
  return { pending: false, message };
}
