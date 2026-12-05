import { useRouter } from "expo-router";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { CalendarChoices } from "../../components/onboarding/ProfileFields";
import { useOnboarding } from "../../context/OnboardingContext";
import { defaultCalendar } from "../../data/calendarOptions";

export default function CalendarScreen() {
  const router = useRouter();
  const { data, updateChoices } = useOnboarding();
  const next = () => router.push("/(onboarding)/interests");
  return <ClassicStep step={5} title="Welcher Kalender soll deinen Tagesvers begleiten?"
    onNext={next} onSkip={() => { updateChoices({ calendar: defaultCalendar }); next(); }}>
    <CalendarChoices value={data.calendar} onChange={(calendar) => updateChoices({ calendar })} />
  </ClassicStep>;
}
