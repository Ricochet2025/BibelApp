import { useRouter } from "expo-router";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { TraditionChoices } from "../../components/onboarding/ProfileFields";
import { useOnboarding } from "../../context/OnboardingContext";
import { profileQuestions } from "../../data/profileOptions";

export default function DenominationScreen() {
  const router = useRouter();
  const { data, updateChoices } = useOnboarding();
  const next = () => router.push("/(onboarding)/interests");
  return <ClassicStep step={4} title={profileQuestions.traditions} detail="Die Angabe ist freiwillig. Du kannst mehrere Traditionen wählen."
    onNext={next} onSkip={() => { updateChoices({ traditions: [], traditionsSyncEnabled: false }); next(); }}>
    <TraditionChoices values={data.traditions} onChange={(traditions) => updateChoices({ traditions })} />
  </ClassicStep>;
}
