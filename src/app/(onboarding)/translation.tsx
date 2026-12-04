import React, { useState } from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { translationOptions } from "../../data/onboardingOptions";

export default function TranslationScreen() {
  const router = useRouter();
  const { data, setTranslation } = useOnboarding();
  const [selected, setSelected] = useState(data.translation);

  return (
    <OnboardingScaffold
      title="Welche Bibelübersetzung bevorzugst du?"
      subtitle="Du kannst das später jederzeit in den Einstellungen ändern."
      step={5}
      totalSteps={16}
      primaryLabel="Weiter"
      primaryDisabled={!selected}
      onPrimaryPress={() => {
        setTranslation(selected);
        router.push("/(onboarding)/word-familiarity");
      }}
      onSkip={() => {
        setTranslation("Noch unentschlossen");
        router.push("/(onboarding)/word-familiarity");
      }}
    >
      {translationOptions.map((option) => (
        <SelectableOption
          key={option.label}
          label={option.label}
          description={option.description}
          selected={selected === option.label}
          onPress={() => setSelected(option.label)}
        />
      ))}
    </OnboardingScaffold>
  );
}
