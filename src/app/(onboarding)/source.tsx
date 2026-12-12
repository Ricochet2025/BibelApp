import React, { useState } from "react";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import SelectableOption from "../../components/onboarding/SelectableOption";
import { useOnboarding } from "../../context/OnboardingContext";

const sources = [
  "Instagram",
  "TikTok",
  "Freund:innen / Familie",
  "App Store",
  "Gemeinde / Kirche",
  "Sonstiges",
];

export default function SourceScreen() {
  const router = useRouter();
  const { data, setSource } = useOnboarding();
  const [selected, setSelected] = useState(data.source);

  return (
    <OnboardingScaffold
      title="Wie bist du auf uns aufmerksam geworden?"
      step={3}
      totalSteps={10}
      primaryLabel="Weiter"
      primaryDisabled={!selected}
      onPrimaryPress={() => {
        setSource(selected);
        router.push("/(onboarding)/denomination");
      }}
    >
      {sources.map((source) => (
        <SelectableOption
          key={source}
          label={source}
          selected={selected === source}
          onPress={() => setSelected(source)}
        />
      ))}
    </OnboardingScaffold>
  );
}
