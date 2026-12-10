import { PersonalQuestion } from "../../components/onboarding/PersonalQuestion";

export default function StrugglingWithScreen() {
  return <PersonalQuestion step={14} field="strugglingWith" title="Womit kämpfst du gerade?"
    next="/(onboarding)/grateful-for" />;
}
