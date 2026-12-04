import React from "react";
import { useRouter } from "expo-router";
import TypewriterVerse from "../../components/onboarding/TypewriterVerse";

export default function Verse3Screen() {
  const router = useRouter();

  return (
    <TypewriterVerse
      verse="Ich vermag alles durch den, der mich mächtig macht."
      reference="Philipper 4,13"
      onContinue={() => router.push("/(onboarding)/home-widgets-intro")}
    />
  );
}
