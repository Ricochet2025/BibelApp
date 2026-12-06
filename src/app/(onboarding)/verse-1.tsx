import React from "react";
import { useRouter } from "expo-router";
import TypewriterVerse from "../../components/onboarding/TypewriterVerse";

export default function Verse1Screen() {
  const router = useRouter();

  return (
    <TypewriterVerse
      verse="Gott ist unsre Zuversicht und Stärke, eine Hilfe in den großen Nöten, die uns getroffen haben."
      reference="Psalm 46,2"
      onContinue={() => router.push("/(onboarding)/denomination")}
    />
  );
}
