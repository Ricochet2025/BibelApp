import { IllustratedStep } from "../../components/onboarding/IllustratedStep";

export default function GoalsIntroScreen() {
  return <IllustratedStep step={11} source={require("../../../assets/onboarding/faith-shepherd.webp")}
    title="Was wünschst du dir für deinen Weg?"
    detail="In den nächsten Fragen geht es um deine Ziele und das, was dich gerade bewegt."
    next="/(onboarding)/goals" />;
}
