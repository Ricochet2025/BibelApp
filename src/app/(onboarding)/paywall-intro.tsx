import { router } from "expo-router";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import PhonePreviewMockup from "../../components/onboarding/PhonePreviewMockup";

export default function PaywallIntro() {
  return <ClassicStep step={22} title="Die Bibel-App für deinen Alltag"
    detail="Lies deinen Tagesvers, vertiefe eine Stelle und sammle deine Gedanken. Du kannst die App kostenlos öffnen oder ein Abo wählen."
    onNext={() => router.push("/(onboarding)/paywall-reminder")}>
    <PhonePreviewMockup />
  </ClassicStep>;
}
