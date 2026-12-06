import React from "react";
import { useRouter } from "expo-router";
import TypewriterVerse from "../../components/onboarding/TypewriterVerse";

export default function Verse2Screen() {
  const router = useRouter();

  return (
    <TypewriterVerse
      verse="Sei stark und mutig! Fürchte dich nicht, denn der Herr, dein Gott, ist mit dir in allem, was du tun wirst."
      reference="Josua 1,9"
      onContinue={() => router.push("/(onboarding)/habit-helper")}
    />
  );
}
