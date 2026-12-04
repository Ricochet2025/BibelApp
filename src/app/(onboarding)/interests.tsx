import React from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { interestOptions } from "../../data/onboardingOptions";

export default function InterestsScreen() {
  const router = useRouter();
  const { data, toggleInterest } = useOnboarding();

  return (
    <OnboardingScaffold
      title="Welche Themen interessieren dich?"
      subtitle="Optional – hilft uns, passende Verse & Lektionen vorzuschlagen."
      step={10}
      totalSteps={16}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/struggling-with")}
      onSkip={() => router.push("/(onboarding)/struggling-with")}
    >
      {interestOptions.map((option) => (
        <SelectableOption
          key={option}
          label={option}
          selected={data.interests.includes(option)}
          onPress={() => toggleInterest(option)}
        />
      ))}
    </OnboardingScaffold>
  );
}
