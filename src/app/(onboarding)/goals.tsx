import { useRouter } from "expo-router";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { GoalChoices } from "../../components/onboarding/ProfileFields";
import { useOnboarding } from "../../context/OnboardingContext";
import { profileQuestions } from "../../data/profileOptions";

export default function GoalsScreen() {
  const router = useRouter();
  const { data, updateChoices } = useOnboarding();
  const next = () => router.push("/(onboarding)/denomination");
  return <ClassicStep step={3} title={profileQuestions.goals} detail="Du kannst mehrere Antworten wählen."
    onNext={next} onSkip={() => { updateChoices({ goals: [] }); next(); }}>
    <GoalChoices values={data.goals} onChange={(goals) => updateChoices({ goals })} />
  </ClassicStep>;
}
