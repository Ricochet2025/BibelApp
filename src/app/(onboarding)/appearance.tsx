import { useRouter } from "expo-router";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { TextSizeChoices } from "../../components/onboarding/ProfileFields";
import { useOnboarding } from "../../context/OnboardingContext";
import { profileQuestions } from "../../data/profileOptions";

export default function AppearanceScreen() {
  const router = useRouter();
  const { data, setTextSize } = useOnboarding();
  const next = () => router.push("/(onboarding)/source");
  return <ClassicStep step={6} title={profileQuestions.size} onNext={next} onSkip={() => { setTextSize("medium"); next(); }}>
    <TextSizeChoices value={data.textSize} onChange={setTextSize} />
  </ClassicStep>;
}
