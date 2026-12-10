import { useCallback, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { CustomerInfo, PurchasesPackage } from "react-native-purchases";
import { goBack } from "../components/ProfileEditor";
import { canUseStore, getPurchaseSdk } from "../lib/purchases";
import { classicTheme, createThemedStyles, useColors } from "../theme";

const currencyCode = process.env.EXPO_PUBLIC_REVENUECAT_LICHTPUNKTE_CURRENCY;
const offeringId = process.env.EXPO_PUBLIC_REVENUECAT_LICHTPUNKTE_OFFERING;
type Package = { item: PurchasesPackage; points: number; pending: boolean };
type Wallet = { balance: number | null; packages: Package[]; offeringError?: boolean };
const purchasing = new Set<string>();
const pendingKey = (id: string) => "lichtpunkte/pending/" + id;

function transactionIds(info: CustomerInfo, productId: string) {
  return info.nonSubscriptionTransactions.filter(tx => tx.productIdentifier === productId)
    .map(tx => tx.transactionIdentifier);
}

async function readWallet(): Promise<Wallet> {
  const empty = { balance: null, packages: [] };
  if (!canUseStore() || !currencyCode) return empty;
  const sdk = await getPurchaseSdk();
  await sdk.invalidateVirtualCurrenciesCache();
  const currencies = await sdk.getVirtualCurrencies();
  const currency = currencies.all[currencyCode];
  if (!currency) return empty;
  const balance = currency.balance;
  try {
    const offering = offeringId ? (await sdk.getOfferings()).all[offeringId] : undefined;
    const amounts = offering?.metadata.lichtpunkte;
    const packages: Package[] = [];
    let customer: CustomerInfo | undefined;
    if (offering && amounts && typeof amounts === "object" && !Array.isArray(amounts)) {
      for (const item of offering.availablePackages) {
        const product = item.product;
        const points: unknown = (amounts as Record<string, unknown>)[product.identifier];
        if (product.productType !== "CONSUMABLE" || typeof points !== "number" || !Number.isSafeInteger(points) || points <= 0) continue;
        const key = pendingKey(product.identifier);
        const saved = await AsyncStorage.getItem(key);
        let pending = saved !== null;
        if (pending && saved && !purchasing.has(product.identifier)) {
          // A deferred consumable appears in the receipt only after Store approval.
          try {
            if (!customer) {
              await sdk.invalidateCustomerInfoCache();
              customer = await sdk.getCustomerInfo();
            }
            const prior: unknown = JSON.parse(saved);
            if (Array.isArray(prior) && transactionIds(customer, product.identifier).some(id => !prior.includes(id))) {
              await AsyncStorage.removeItem(key);
              pending = false;
            }
          } catch { /* Keep the pending order until the receipt can be checked again. */ }
        }
        packages.push({ item, points, pending });
      }
    }
    return { balance, packages: packages.sort((a, b) => a.points - b.points) };
  } catch {
    return { balance, packages: [], offeringError: true };
  }
}

export default function LightPoints() {
  const styles = useStyles();
  const colors = useColors();
  const [wallet, setWallet] = useState<Wallet>({ balance: null, packages: [] });
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const lock = useRef(false);
  const alive = useRef(true);
  const refresh = useCallback(() => {
    if (lock.current) return;
    lock.current = true;
    return readWallet().then(next => {
      if (alive.current) setWallet(next);
    }, () => {
      if (alive.current) setMessage("Das Guthaben konnte nicht geladen werden. Versuche es erneut.");
    }).finally(() => { lock.current = false; if (alive.current) setBusy(false); });
  }, []);
  useEffect(() => {
    alive.current = true;
    void refresh();
    return () => { alive.current = false; };
  }, [refresh]);

  async function buy(pack: Package) {
    const productId = pack.item.product.identifier;
    if (lock.current || pack.pending || purchasing.has(productId)) return;
    lock.current = true;
    purchasing.add(productId);
    setBusy(true);
    setMessage("");
    const key = pendingKey(productId);
    let storeOpened = false;
    let purchased = false;
    try {
      if (await AsyncStorage.getItem(key) !== null) {
        const current = await readWallet();
        if (alive.current) setWallet(current);
        return;
      }
      const sdk = await getPurchaseSdk();
      const prior = transactionIds(await sdk.getCustomerInfo(), productId);
      // Persist before opening the Store sheet so leaving the screen cannot start another order.
      await AsyncStorage.setItem(key, JSON.stringify(prior));
      storeOpened = true;
      await sdk.purchasePackage(pack.item);
      purchased = true;
      await AsyncStorage.removeItem(key);
      const next = await readWallet();
      if (alive.current) {
        setWallet(next);
        setMessage(next.balance !== null && next.balance > (wallet.balance ?? 0)
          ? "Dein Guthaben wurde aktualisiert." : "Der Store hat den Kauf bestätigt. Die Gutschrift wird verarbeitet.");
      }
    } catch (error) {
      const issue = error as { code?: string | number; userCancelled?: boolean } | null;
      const deferred = String(issue?.code) === "20";
      if (storeOpened && !deferred && !purchased) await AsyncStorage.removeItem(key).catch(() => undefined);
      if (alive.current && deferred) {
        setWallet(current => ({ ...current, packages: current.packages.map(p => p.item.product.identifier === productId ? { ...p, pending: true } : p) }));
        setMessage("Der App Store wartet auf die Freigabe des Kaufs.");
      } else if (alive.current && !issue?.userCancelled && String(issue?.code) !== "1") {
        setMessage(purchased ? "Der Kauf ist bestätigt. Lade dein Guthaben erneut." : storeOpened
          ? "Der Kauf wurde noch nicht bestätigt. Prüfe dein Guthaben." : "Der Kauf konnte nicht gestartet werden. Versuche es erneut.");
      }
    } finally { purchasing.delete(productId); lock.current = false; if (alive.current) setBusy(false); }
  }

  function clearDeclined(pack: Package) {
    const productId = pack.item.product.identifier;
    if (purchasing.has(productId) || lock.current) return;
    Alert.alert("Abgelehnte Anfrage zurücksetzen?", "Setze die Anfrage erst zurück, wenn sie im App Store abgelehnt wurde.", [
      { text: "Zurück", style: "cancel" },
      { text: "Anfrage zurücksetzen", onPress: () => {
        if (lock.current || purchasing.has(productId)) return;
        void AsyncStorage.removeItem(pendingKey(productId)).then(() => {
          if (alive.current) { setMessage(""); void refresh(); }
        }).catch(() => { if (alive.current) setMessage("Die Anfrage konnte nicht zurückgesetzt werden."); });
      } },
    ]);
  }

  return <SafeAreaView style={styles.page}><ScrollView contentContainerStyle={styles.content}>
    <Pressable onPress={goBack} accessibilityRole="button" style={styles.back}><Text style={styles.link}>‹ Zurück</Text></Pressable>
    <Text accessibilityRole="header" style={styles.title}>Lichtpunkte</Text>
    <Text style={styles.body}>Dein Guthaben für den interaktiven Chat. Zusätzliche Lichtpunkte erhältst du als Einzelkauf.</Text>
    {wallet.balance !== null && <View style={styles.card}>
      <Text style={styles.body}>Dein Guthaben</Text><Text style={styles.amount}>{wallet.balance.toLocaleString("de-DE")} Lichtpunkte</Text>
    </View>}
    {wallet.packages.map(pack => <View key={pack.item.identifier} style={styles.card}>
      <Text style={styles.packTitle}>{pack.points.toLocaleString("de-DE")} Lichtpunkte</Text>
      {pack.pending ? <>
        <Text style={styles.body}>Der Kauf wartet auf die Bestätigung im App Store.</Text>
        <Pressable disabled={busy} accessibilityRole="button" onPress={() => clearDeclined(pack)} style={styles.back}>
          <Text style={styles.link}>Abgelehnte Anfrage zurücksetzen</Text>
        </Pressable>
      </> : <Pressable accessibilityRole="button" accessibilityLabel={`${pack.points} Lichtpunkte für ${pack.item.product.priceString} kaufen`}
        disabled={busy} onPress={() => void buy(pack)} style={styles.back}>
        <Text style={styles.link}>Für {pack.item.product.priceString} kaufen</Text>
      </Pressable>}
    </View>)}
    {wallet.offeringError && <Text accessibilityLiveRegion="polite" style={styles.note}>
      Die Lichtpunkte-Pakete konnten nicht geladen werden. Mit „Guthaben aktualisieren“ kannst du es erneut versuchen.
    </Text>}
    {busy && <ActivityIndicator color={colors.primary} />}
    {!busy && !wallet.packages.length && !wallet.offeringError && !message && <Text style={styles.note}>
      {canUseStore() ? "Aktuell sind keine Lichtpunkte-Pakete verfügbar." : "Verfügbare Pakete findest du in der iPhone-App."}
    </Text>}
    {!!message && <Text accessibilityLiveRegion="polite" style={styles.note}>{message}</Text>}
    {canUseStore() && !!currencyCode && <Pressable disabled={busy} accessibilityRole="button" onPress={() => { setBusy(true); setMessage(""); void refresh(); }} style={styles.back}>
      <Text style={styles.link}>Guthaben aktualisieren</Text>
    </Pressable>}
  </ScrollView></SafeAreaView>;
}

const useStyles = createThemedStyles(c => StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  content: { padding: 24, gap: 14, alignSelf: "center", width: "100%", maxWidth: 620 },
  back: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }, link: { fontWeight: "600", color: c.primary, fontSize: 16 },
  title: { color: c.primaryDark, fontFamily: classicTheme.serif, fontSize: 34 }, body: { color: c.text, fontSize: 16, lineHeight: 24 },
  card: { padding: 18, gap: 6, backgroundColor: c.surface, borderRadius: 14, borderWidth: 1, borderColor: c.border },
  amount: { color: c.primary, fontFamily: classicTheme.serif, fontSize: 28 }, packTitle: { color: c.text, fontSize: 18, fontWeight: "600" },
  note: { color: c.textMuted, fontSize: 15, lineHeight: 22 },
}));
