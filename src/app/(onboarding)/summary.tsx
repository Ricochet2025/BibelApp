import React from "react";
import { useRouter } from "expo-router";
import SectionIntro from "../../components/onboarding/SectionIntro";
import { useOnboarding } from "../../context/OnboardingContext";

export default function SummaryScreen() {
  const router = useRouter();
  const { data } = useOnboarding();

  return (
    <SectionIntro
      title={`Schön, dich kennenzulernen${data.name ? `, ${data.name}` : ""}!`}
      subtitle="In den folgenden Fragen lernen wir dich noch etwas besser kennen, damit du das beste Erlebnis mit der App bekommst."
      onContinue={() => router.push("/(onboarding)/source")}
      backgroundImage={require("../../../assets/onboarding/well-conversation.webp")}
      backgroundImageAspectRatio={1774 / 887}
      backgroundImageFocalY={0.22}
    />
  );
}
