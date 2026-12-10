import { router } from "expo-router";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { EditionChoices } from "../../components/onboarding/ProfileFields";
import { useOnboarding } from "../../context/OnboardingContext";

export default function TranslationScreen() {
  const {data, setTranslation} = useOnboarding();
  const next = () => router.push("/(onboarding)/appearance");
  return <ClassicStep step={7} title="Welche Bibelausgabe möchtest du lesen?"
    detail="Deine Bibliothek öffnet sich in dieser Ausgabe. Du kannst sie im Profil wechseln."
    onNext={next} onSkip={next}>
    <EditionChoices value={data.translation} onChange={setTranslation}/>
  </ClassicStep>;
}
