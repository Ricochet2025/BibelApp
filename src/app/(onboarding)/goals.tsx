import { PersonalQuestion } from "../../components/onboarding/PersonalQuestion";

export default function GoalsScreen() {
  return <PersonalQuestion step={12} field="goals" title="Warum möchtest du die App nutzen?"
    next="/(onboarding)/interests" />;
}
