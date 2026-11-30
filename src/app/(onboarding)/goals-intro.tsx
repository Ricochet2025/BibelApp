import React from "react";
import { useRouter } from "expo-router";
import SectionIntro from "../../components/onboarding/SectionIntro";

export default function GoalsIntroScreen() {
  const router = useRouter();

  return (
    <SectionIntro
      eyebrow="TEIL 3 VON 3"
      title="Jetzt personalisieren wir deine Erfahrung"
      subtitle="Erzähl uns, was du dir von der App wünschst."
      onContinue={() => router.push("/(onboarding)/goals")}
    />
  );
}
