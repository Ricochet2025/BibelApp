import React, { useState } from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";
import { denominationOptions } from "../../data/onboardingOptions";

export default function DenominationScreen() {
  const router = useRouter();
  const { data, setDenomination } = useOnboarding();
  const [selected, setSelected] = useState(data.denomination);

  return (
    <OnboardingScaffold
      title="Welcher Konfession fühlst du dich zugehörig?"
      step={4}
      totalSteps={13}
      primaryLabel="Weiter"
      primaryDisabled={!selected}
      onPrimaryPress={() => {
        setDenomination(selected);
        router.push("/(onboarding)/translation");
      }}
      onSkip={() => {
        setDenomination("Lieber nicht sagen");
        router.push("/(onboarding)/translation");
      }}
    >
      {denominationOptions.map((option) => (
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
