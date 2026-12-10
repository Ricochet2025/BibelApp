import { PersonalQuestion } from "../../components/onboarding/PersonalQuestion";

export default function GratefulForScreen() {
  return <PersonalQuestion step={15} field="gratefulFor" title="Wofür bist du gerade dankbar?"
    next="/(onboarding)/verse-2" />;
}
