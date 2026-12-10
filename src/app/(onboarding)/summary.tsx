import { IllustratedStep } from "../../components/onboarding/IllustratedStep";
import { useOnboarding } from "../../context/OnboardingContext";

export default function SummaryScreen() {
  const { data } = useOnboarding();
  const name = data.name.trim();
  return <IllustratedStep step={4} source={require("../../../assets/onboarding/well-conversation.webp")}
    title={name ? `Schön, dass du da bist, ${name}!` : "Schön, dass du da bist"}
    detail="Du wählst, was du über dich erzählen möchtest."
    next="/(onboarding)/source" />;
}
