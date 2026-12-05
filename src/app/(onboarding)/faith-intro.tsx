import React from "react";
import { useRouter } from "expo-router";
import SectionIntro from "../../components/onboarding/SectionIntro";

export default function FaithIntroScreen() {
  const router = useRouter();

  return (
    <SectionIntro
      eyebrow="TEIL 2 VON 3"
      title="Lass uns über deinen Glauben sprechen"
      subtitle="Ein paar kurze Fragen dazu, wo du gerade stehst."
      hint="Du musst keine Frage beantworten – du kannst jede einzelne überspringen. Die Angaben sind nur für dich und werden nirgendwo geteilt."
      onContinue={() => router.push("/(onboarding)/denomination")}
      backgroundImage={require("../../../assets/onboarding/faith-shepherd.webp")}
    />
  );
}
