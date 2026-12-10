import { IllustratedStep } from "../../components/onboarding/IllustratedStep";

export default function WelcomeScreen() {
  return <IllustratedStep step={1} source={require("../../../assets/onboarding/welcome-jesus.webp")}
    title="Näher bei Gottes Wort"
    detail="Lies die Bibel, nimm dir Zeit für ein Gebet oder stell eine Frage zum Text."
    next="/(onboarding)/journey-verse" />;
}
