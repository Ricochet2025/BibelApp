import React from "react";
import { useRouter } from "expo-router";
import TypewriterVerse from "../../components/onboarding/TypewriterVerse";

export default function JourneyVerseScreen() {
  const router = useRouter();

  return (
    <TypewriterVerse
      verse="Verlaß dich auf den HERRN von ganzem Herzen und verlaß dich nicht auf deinen Verstand, sondern gedenke an ihn in allen deinen Wegen, so wird er dich recht führen."
      reference="Sprüche 3,5-6"
      onContinue={() => router.push("/(onboarding)/personalize-intro")}
    />
  );
}
