import { router } from "expo-router";
import { SubscriptionPlans } from "../../components/SubscriptionPlans";
import { useOnboarding } from "../../context/OnboardingContext";

export default function PaywallPlans() {
  const { data, complete, updateChoices } = useOnboarding();
  return <SubscriptionPlans onboarding={{
    plan: data.planPreference,
    choosePlan: planPreference => updateChoices({ planPreference }),
    trialReminder: data.trialReminderRequested,
    finish: async () => { await complete(); router.replace("/(tabs)"); },
  }} />;
}
