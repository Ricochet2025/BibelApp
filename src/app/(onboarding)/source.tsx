import { useRouter } from "expo-router";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { SourceChoices } from "../../components/onboarding/ProfileFields";
import { useOnboarding } from "../../context/OnboardingContext";
import { profileQuestions } from "../../data/profileOptions";

export default function SourceScreen() {
  const router = useRouter();
  const { data, setSource } = useOnboarding();
  const next = () => router.push("/(onboarding)/verse-1");
  return <ClassicStep step={5} title={profileQuestions.source}
    onNext={next} onSkip={() => { setSource(""); next(); }}>
    <SourceChoices value={data.source} onChange={setSource} />
  </ClassicStep>;
}
