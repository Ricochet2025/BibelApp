import React from "react";
import { useRouter } from "expo-router";
import SectionIntro from "../../components/onboarding/SectionIntro";

export default function PersonalizeIntroScreen() {
  const router = useRouter();

  return (
    <SectionIntro
      eyebrow="TEIL 1 VON 3"
      title="Personalisiere die App mit ein paar Angaben zu dir"
      subtitle="Nur ein paar schnelle Fragen, damit wir alles auf dich zuschneiden können."
      onContinue={() => router.push("/(onboarding)/name")}
    />
  );
}
