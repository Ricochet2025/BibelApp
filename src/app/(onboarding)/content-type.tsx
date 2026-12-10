import { PersonalQuestion } from "../../components/onboarding/PersonalQuestion";

export default function ContentTypeScreen() {
  return <PersonalQuestion step={10} field="contentTypes" title="Welche Art von Inhalten bevorzugst du?"
    next="/(onboarding)/goals-intro" />;
}
