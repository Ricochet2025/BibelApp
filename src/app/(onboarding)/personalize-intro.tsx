import React from "react";
import { useRouter } from "expo-router";
import SectionIntro from "../../components/onboarding/SectionIntro";

export default function PersonalizeIntroScreen() {
  const router = useRouter();

  return (
    <SectionIntro
      title="Auf den folgenden Seiten haben wir ein paar Fragen an dich. Je besser du sie beantwortest, desto höher ist dein Erlebnis mit der App und desto stärker kannst du sie für dich nutzen."
      compactTitle
      onContinue={() => router.push("/(onboarding)/name")}
      backgroundImage={require("../../../assets/onboarding/personalize-well.webp")}
    />
  );
}
