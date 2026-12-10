import { PersonalQuestion } from "../../components/onboarding/PersonalQuestion";

export default function HabitHelperScreen() {
  return <PersonalQuestion step={17} field="habitHelper" title="Was würde dir helfen, Glauben zur täglichen Gewohnheit zu machen?"
    next="/(onboarding)/verse-3" />;
}
