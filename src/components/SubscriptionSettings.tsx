import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { canUseStore, getPurchaseSdk, restoreMembership, setTrialReminderPreference, subscriptionEntitlement, trialReminderPreference, useStoreCustomer } from "../lib/purchases";
import { classicTheme, createThemedStyles } from "../theme";

export function SubscriptionSettings() {
  const styles = useStyles();
  const customer = useStoreCustomer();
  const access = customer && subscriptionEntitlement(customer);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [wanted, setWanted] = useState(false);
  const lock = useRef(false);
  useFocusEffect(useCallback(() => {
    let live = true;
    void trialReminderPreference().then(value => { if (live) setWanted(value); }).catch(() => undefined);
    return () => { live = false; };
  }, []));
  const available = canUseStore();

  async function act(action: () => Promise<string>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try { setMessage(await action()); }
    catch { setMessage("Die Aktion konnte nicht abgeschlossen werden. Bitte versuche es erneut."); }
    finally { lock.current = false; setBusy(false); }
  }
  const ends = access?.expirationDateMillis ? new Date(access.expirationDateMillis).toLocaleDateString("de-DE") : "";
  const status = access
    ? access.periodType === "TRIAL" && ends ? `Probezeit bis ${ends}.` : "Dein Abo ist aktiv."
    : customer ? "Kein aktives Abo gefunden." : "Der Abo-Status ist derzeit unbekannt.";
  return <View style={styles.section}>
    <Text style={styles.heading}>Dein Abo</Text>
    {available && <Text style={styles.detail}>{status}</Text>}
    {!access && <Pressable style={styles.link} disabled={busy} accessibilityRole="button" onPress={() => router.push("/mitgliedschaft")}>
      <Text style={styles.linkText}>Tarife ansehen</Text>
    </Pressable>}
    {!!access && access.willRenew === false && <Text style={styles.detail}>Die automatische Verlängerung ist ausgeschaltet.</Text>}
    {access?.periodType === "TRIAL" && access.willRenew && <View style={styles.row}>
      <Text style={styles.label}>Vor dem Probeende erinnern</Text>
      <Switch value={wanted} disabled={busy} accessibilityLabel="Vor dem Probeende erinnern" onValueChange={enabled => void act(async () => {
        const result = await setTrialReminderPreference(enabled);
        setWanted(enabled);
        return result || (enabled ? "Erinnerungswunsch gespeichert." : "Erinnerung ausgeschaltet.");
      })} />
    </View>}
    {available && <><Pressable style={styles.link} disabled={busy} accessibilityRole="button" onPress={() => void act(async () => {
      const sdk = await getPurchaseSdk();
      await sdk.showManageSubscriptions();
      return "";
    })}><Text style={styles.linkText}>Abo verwalten</Text></Pressable>
    <Pressable style={styles.link} disabled={busy} accessibilityRole="button" onPress={() => void act(async () =>
      await restoreMembership() ? "Dein aktives Abo wurde wiederhergestellt." : "Für dieses Store-Konto wurde kein aktives Abo gefunden."
    )}><Text style={styles.linkText}>Käufe wiederherstellen</Text></Pressable></>}
    {!!message && <Text accessibilityLiveRegion="polite" style={styles.detail}>{message}</Text>}
  </View>;
}
const useStyles = createThemedStyles(c => StyleSheet.create({
  section: { paddingVertical: 12, gap: 5 }, heading: { color: c.primaryDark, fontFamily: classicTheme.serif, fontSize: 24 },
  detail: { color: c.textMuted, fontSize: 15, lineHeight: 21 }, row: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { flex: 1, color: c.text }, link: { minHeight: 44, justifyContent: "center" }, linkText: { color: c.primary, fontWeight: "600", textDecorationLine: "underline" },
}));
