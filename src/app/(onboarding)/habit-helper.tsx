import React from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { habitHelperOptions } from "../../data/onboardingOptions";

export default function HabitHelperScreen() {
  const router = useRouter();
  const { data, toggleHabitHelper } = useOnboarding();

  return (
    <OnboardingScaffold
      title="Was würde dir helfen, Glauben zur täglichen Gewohnheit zu machen?"
      subtitle="Mehrfachauswahl möglich."
      step={9}
      totalSteps={10}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/home-widgets-intro")}
      onSkip={() => router.push("/(onboarding)/home-widgets-intro")}
    >
      {habitHelperOptions.map((option) => (
        <SelectableOption
          key={option}
          label={option}
          selected={data.habitHelper.includes(option)}
          onPress={() => toggleHabitHelper(option)}
        />
      ))}
    </OnboardingScaffold>
  );
}
