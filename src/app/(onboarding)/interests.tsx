import { PersonalQuestion } from "../../components/onboarding/PersonalQuestion";

export default function InterestsScreen() {
  return <PersonalQuestion step={13} field="interests" title="Welche Themen interessieren dich?"
    next="/(onboarding)/struggling-with" />;
}
