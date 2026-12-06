import React from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { strugglingWithOptions } from "../../data/onboardingOptions";

export default function StrugglingWithScreen() {
  const router = useRouter();
  const { data, toggleStrugglingWith } = useOnboarding();

  return (
    <OnboardingScaffold
      title="Womit kämpfst du gerade?"
      subtitle="Mehrfachauswahl möglich."
      step={10}
      totalSteps={13}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/grateful-for")}
      onSkip={() => router.push("/(onboarding)/grateful-for")}
    >
      {strugglingWithOptions.map((option) => (
        <SelectableOption
          key={option}
          label={option}
          selected={data.strugglingWith.includes(option)}
          onPress={() => toggleStrugglingWith(option)}
        />
      ))}
    </OnboardingScaffold>
  );
}
