import React, { useState } from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { wordFamiliarityOptions } from "../../data/onboardingOptions";

export default function WordFamiliarityScreen() {
  const router = useRouter();
  const { data, setWordFamiliarity } = useOnboarding();
  const [selected, setSelected] = useState(data.wordFamiliarity);

  return (
    <OnboardingScaffold
      title="Wie vertraut bist du mit Gottes Wort?"
      step={6}
      totalSteps={16}
      primaryLabel="Weiter"
      primaryDisabled={!selected}
      onPrimaryPress={() => {
        setWordFamiliarity(selected);
        router.push("/(onboarding)/faith-stage");
      }}
      onSkip={() => router.push("/(onboarding)/faith-stage")}
    >
      {wordFamiliarityOptions.map((option) => (
        <SelectableOption
          key={option}
          label={option}
          selected={selected === option}
          onPress={() => setSelected(option)}
        />
      ))}
    </OnboardingScaffold>
  );
}
