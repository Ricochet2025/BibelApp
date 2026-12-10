import { useRouter, type Href } from "expo-router";
import { choiceOptions } from "../../data/onboardingOptions";
import { useOnboarding } from "../../context/OnboardingContext";
import { MultiChoices } from "./ProfileFields";
import { ClassicStep } from "./ClassicStep";

type MultiChoice = "contentTypes" | "goals" | "interests" | "strugglingWith" | "gratefulFor" | "habitHelper";

export function PersonalQuestion({ step, title, field, next }: {
  step: number; title: string; field: MultiChoice; next: Href;
}) {
  const router = useRouter();
  const { data, updateChoices } = useOnboarding();
  const advance = () => router.push(next);
  return <ClassicStep step={step} title={title} detail="Du kannst mehrere Antworten wählen."
    onNext={advance} onSkip={() => { updateChoices({ [field]: [] }); advance(); }}>
    <MultiChoices options={choiceOptions[field]} values={data[field]} onChange={(values) => updateChoices({ [field]: values })} />
  </ClassicStep>;
}
