import React from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { contentTypeOptions } from "../../data/onboardingOptions";

export default function ContentTypeScreen() {
  const router = useRouter();
  const { data, toggleContentType } = useOnboarding();

  return (
    <OnboardingScaffold
      title="Welche Art von Inhalten bevorzugst du?"
      subtitle="Mehrfachauswahl möglich."
      step={7}
      totalSteps={15}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/goals-intro")}
      onSkip={() => router.push("/(onboarding)/goals-intro")}
    >
      {contentTypeOptions.map((option) => (
        <SelectableOption
          key={option}
          label={option}
          selected={data.contentTypes.includes(option)}
          onPress={() => toggleContentType(option)}
        />
      ))}
    </OnboardingScaffold>
  );
}
