import { useRouter } from "expo-router";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { useOnboarding } from "../../context/OnboardingContext";
import { FaithExperienceChoice } from "../../components/onboarding/ProfileFields";

export default function FaithStageScreen() {
  const router = useRouter();
  const { data, updateChoices } = useOnboarding();
  const next = () => router.push("/(onboarding)/content-type");
  return <ClassicStep step={9} title="Wo stehst du gerade in deinem Glauben?"
    onNext={next} onSkip={() => { updateChoices({ faithExperience: "" }); next(); }}>
    <FaithExperienceChoice value={data.faithExperience} onChange={(faithExperience) => updateChoices({ faithExperience })} />
  </ClassicStep>;
}
