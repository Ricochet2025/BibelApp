import { VersePause } from "../../components/onboarding/VersePause";

export default function JourneyVerseScreen() {
  return <VersePause step={2} reading="trust" next="/(onboarding)/name" />;
}
