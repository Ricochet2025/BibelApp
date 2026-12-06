import React from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { gratefulForOptions } from "../../data/onboardingOptions";

export default function GratefulForScreen() {
  const router = useRouter();
  const { data, toggleGratefulFor } = useOnboarding();

  return (
    <OnboardingScaffold
      title="Wofür bist du gerade dankbar?"
      subtitle="Mehrfachauswahl möglich."
      step={11}
      totalSteps={15}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/verse-2")}
      onSkip={() => router.push("/(onboarding)/verse-2")}
    >
      {gratefulForOptions.map((option) => (
        <SelectableOption
          key={option}
          label={option}
          selected={data.gratefulFor.includes(option)}
          onPress={() => toggleGratefulFor(option)}
        />
      ))}
    </OnboardingScaffold>
  );
}
