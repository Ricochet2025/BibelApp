import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Choice, ClassicStep } from "./onboarding/ClassicStep";
import { PaywallFeatures } from "./onboarding/PaywallFeatures";
import { SafeAreaView } from "react-native-safe-area-context";
import { goBack } from "./ProfileEditor";
import { buySubscription, canUseStore, loadStorePlans, purchaseFailure, restoreMembership, subscriptionEntitlement, useStoreCustomer, type StorePlan } from "../lib/purchases";
import { classicTheme, createThemedStyles } from "../theme";

type OnboardingCheckout = {
  plan: StorePlan["period"];
  choosePlan: (period: StorePlan["period"]) => void;
  trialReminder: boolean;
  finish: () => Promise<void>;
};

export function SubscriptionPlans({ onboarding }: { onboarding?: OnboardingCheckout }) {
  const styles = useStyles();
  const [profilePlan, setProfilePlan] = useState<StorePlan["period"]>("yearly");
  const [profileReminder, setProfileReminder] = useState(false);
  const wantsReminder = onboarding?.trialReminder ?? profileReminder;
  const customer = useStoreCustomer();
  const access = customer && subscriptionEntitlement(customer);
  const [plans, setPlans] = useState<StorePlan[]>([]);
  const [attempt, retry] = useState(0);
  const [loading, setLoading] = useState(canUseStore);
  const [working, setWorking] = useState(false);
  const [awaitingAccess, setAwaitingAccess] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const lock = useRef(false);
  useEffect(() => {
    if (!canUseStore()) return;
    let live = true;
    void loadStorePlans().then(value => { if (live) setPlans(value); }).catch(() => {
      if (live) { setPlans([]); setError("Die Angebote des App Store konnten nicht geladen werden."); }
    }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [attempt]);
  const selected = plans.find(plan => plan.period === (onboarding?.plan ?? profilePlan)) ?? plans[0];

  async function submit(action: "finish" | "buy" | "restore") {
    if (lock.current) return;
    lock.current = true;
    setWorking(true);
    setMessage("");
    setError("");
    try {
      if (action === "finish") {
        if (onboarding) await onboarding.finish();
        else goBack();
        return;
      }
      if (action === "restore") {
        const restored = await restoreMembership();
        setMessage(restored ? "Dein aktives Abo wurde wiederhergestellt." : "Für dieses Store-Konto wurde kein aktives Abo gefunden.");
        return;
      }
      if (!selected || loading || access) return;
      const result = await buySubscription(selected, plans, wantsReminder);
      if (result.pending) { setAwaitingAccess(true); setError(result.message); }
      else setMessage(result.message);
    } catch (issue) {
      if (action === "buy" && typeof issue === "object" && issue && "code" in issue && issue.code === "20") setAwaitingAccess(true);
      setError(action === "buy" ? purchaseFailure(issue) : action === "restore"
        ? "Die Käufe konnten nicht wiederhergestellt werden. Bitte versuche es erneut."
        : "Das Profil konnte nicht gespeichert werden. Bitte versuche es erneut.");
    } finally { lock.current = false; setWorking(false); }
  }
  const offer = !access && !awaitingAccess && !!selected && !loading;
  const buyText = selected?.trial ? `${selected.trial} kostenlos testen` : "Kostenpflichtig abonnieren";
  const storeAvailable = canUseStore();
  const next = () => void submit(offer ? "buy" : "finish");
  const finishLabel = onboarding ? (access ? "Bibel-App öffnen" : "Kostenlos fortfahren") : "Zurück zum Profil";
  const nextLabel = offer ? buyText : finishLabel;
  const content = <>
    {access ? <Text style={styles.body}>Dein Abo ist aktiv.</Text> : <>
      {loading && <Text accessibilityLiveRegion="polite" style={styles.body}>Angebote werden geladen …</Text>}
      {!loading && plans.map(plan => {
        const period = plan.period === "yearly" ? "Jahr" : "Monat";
        const price = `${plan.pkg.product.priceString} pro ${period}`;
        return <Choice key={plan.period} label={`${plan.period === "yearly" ? "Jährlich" : "Monatlich"} · ${price}`}
          detail={plan.trial ? `${plan.trial} kostenlos, danach ${price}. Automatische Verlängerung.` : "Automatische Verlängerung zum angegebenen Preis."}
          selected={plan === selected} onPress={() => { if (!working) (onboarding?.choosePlan ?? setProfilePlan)(plan.period); }} />;
      })}
      {!loading && !plans.length && <Text style={styles.body}>{storeAvailable ? "Derzeit ist kein Tarif zur Buchung verfügbar." : "Abos sind in der iOS-App über den App Store verfügbar."}</Text>}
      {storeAvailable && !loading && !plans.length && <Pressable accessibilityRole="button" style={styles.link} disabled={working} onPress={() => { setError(""); setLoading(true); retry(i => i + 1); }}>
        <Text style={styles.linkText}>Angebote erneut laden</Text>
      </Pressable>}
    </>}
    {!onboarding && offer && selected.trial && <Choice multiple label="Vor dem Probeende erinnern"
      detail="Erinnerung einen Tag vor dem bestätigten Probeende." selected={profileReminder}
      onPress={() => { if (!working) setProfileReminder(!profileReminder); }} />}
    <Text style={styles.heading}>Interaktiver Chat</Text>
    <Text style={styles.body}>Lichtpunkte sind dein Chatguthaben. Im Profil findest du deinen Bestand und die verfügbaren Zusatzpakete.</Text>
    <PaywallFeatures />
    {storeAvailable && <Pressable accessibilityRole="button" style={styles.link} disabled={working} onPress={() => void submit("restore")}>
      <Text style={styles.linkText}>Käufe wiederherstellen</Text>
    </Pressable>}
    {offer && onboarding && <Pressable accessibilityRole="button" style={styles.link} disabled={working} onPress={() => void submit("finish")}>
      <Text style={styles.linkText}>Kostenlos fortfahren</Text>
    </Pressable>}
    {!!message && <View accessibilityLiveRegion="polite" style={styles.notice}><Text style={styles.body}>{message}</Text></View>}
  </>;
  if (onboarding) return <ClassicStep step={24} title="Deine Mitgliedschaft" onNext={next}
    nextLabel={nextLabel} busy={working} error={error}>{content}</ClassicStep>;
  return <SafeAreaView style={styles.page}><ScrollView contentContainerStyle={styles.layout}>
    <Pressable accessibilityRole="button" disabled={working} style={styles.link} onPress={goBack}><Text style={styles.linkText}>‹ Zurück</Text></Pressable>
    <Text accessibilityRole="header" style={styles.title}>Deine Mitgliedschaft</Text>
    {content}
    {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    <Pressable accessibilityRole="button" disabled={working} onPress={next} style={[styles.primary, working && { opacity: 0.6 }]}>
      <Text style={styles.primaryText}>{working ? "Einen Moment …" : nextLabel}</Text>
    </Pressable>
  </ScrollView></SafeAreaView>;
}

const useStyles = createThemedStyles(c => StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  layout: { padding: 22, alignSelf: "center", width: "100%", maxWidth: 620 },
  title: { color: c.primaryDark, fontSize: 36, fontFamily: classicTheme.serif, marginVertical: 12 },
  primary: { marginTop: 16, minHeight: 50, borderRadius: 12, justifyContent: "center", alignItems: "center", backgroundColor: c.primary },
  primaryText: { color: c.light, fontWeight: "700", fontSize: 16 }, error: { color: c.danger, paddingVertical: 8 },
  heading: { color: c.primaryDark, marginTop: 16, fontSize: 23, fontFamily: classicTheme.serif },
  body: { color: c.textMuted, marginVertical: 4, fontSize: 15, lineHeight: 22 },
  link: { minHeight: 44, justifyContent: "center" }, linkText: { fontWeight: "600", color: c.primary, textDecorationLine: "underline" },
  notice: { padding: 12, borderRadius: 9, backgroundColor: c.sage },
}));
