import React, { useState } from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { faithStageOptions } from "../../data/onboardingOptions";

export default function FaithStageScreen() {
  const router = useRouter();
  const { data, setFaithStage } = useOnboarding();
  const [selected, setSelected] = useState(data.faithStage);

  return (
    <OnboardingScaffold
      title="Wo stehst du gerade in deinem Glauben?"
      step={7}
      totalSteps={16}
      primaryLabel="Weiter"
      primaryDisabled={!selected}
      onPrimaryPress={() => {
        setFaithStage(selected);
        router.push("/(onboarding)/content-type");
      }}
      onSkip={() => router.push("/(onboarding)/content-type")}
    >
      {faithStageOptions.map((option) => (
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
