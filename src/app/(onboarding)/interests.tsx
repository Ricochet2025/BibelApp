import { useRouter } from "expo-router";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { ScriptureChoices } from "../../components/onboarding/ProfileFields";
import { useOnboarding } from "../../context/OnboardingContext";
import { profileQuestions } from "../../data/profileOptions";

export default function InterestsScreen() {
  const router = useRouter();
  const { data, updateChoices } = useOnboarding();
  const next = () => router.push("/(onboarding)/translation");
  return <ClassicStep step={6} title={profileQuestions.scriptures} detail="Wähle ganze Sammlungen oder einzelne Bücher."
    onNext={next} onSkip={() => { updateChoices({ scriptureInterests: [] }); next(); }}>
    <ScriptureChoices values={data.scriptureInterests} onChange={(scriptureInterests) => updateChoices({ scriptureInterests })} />
  </ClassicStep>;
}
