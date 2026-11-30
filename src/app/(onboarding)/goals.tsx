import React from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { goalOptions } from "../../data/onboardingOptions";

export default function GoalsScreen() {
  const router = useRouter();
  const { data, toggleGoal } = useOnboarding();

  return (
    <OnboardingScaffold
      title="Warum möchtest du die App nutzen?"
      subtitle="Mehrfachauswahl möglich."
      step={10}
      totalSteps={15}
      primaryLabel="Weiter"
      primaryDisabled={data.goals.length === 0}
      onPrimaryPress={() => router.push("/(onboarding)/interests")}
      onSkip={() => router.push("/(onboarding)/interests")}
    >
      {goalOptions.map((option) => (
        <SelectableOption
          key={option}
          label={option}
          selected={data.goals.includes(option)}
          onPress={() => toggleGoal(option)}
        />
      ))}
    </OnboardingScaffold>
  );
}
