import React from "react";
import { useRouter } from "expo-router";
import SectionIntro from "../../components/onboarding/SectionIntro";

export default function GoalsIntroScreen() {
  const router = useRouter();

  return (
    <SectionIntro
      title="Jetzt personalisieren wir deine Erfahrung"
      onContinue={() => router.push("/(onboarding)/goals")}
      backgroundImage={require("../../../assets/onboarding/faith-shepherd.webp")}
      backgroundImageAspectRatio={1774 / 887}
      backgroundImageFocalY={0.3}
      backgroundImageZoom={1.12}
      topSpacerFlex={5}
      bottomSpacerFlex={0.6}
    />
  );
}
