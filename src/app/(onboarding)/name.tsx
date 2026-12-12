import React, { useState } from "react";
import { TextInput, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import { createThemedStyles, spacing, useColors, onboardingSurface, onboardingBorder } from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";

export default function NameScreen() {
  const styles = useStyles();
  const colors = useColors();
  const router = useRouter();
  const { data, setName } = useOnboarding();
  const [value, setValue] = useState(data.name);

  return (
    <OnboardingScaffold
      title="Wie möchtest du genannt werden?"
      step={2}
      totalSteps={10}
      primaryLabel="Weiter"
      primaryDisabled={!value.trim()}
      onPrimaryPress={() => {
        setName(value.trim());
        router.push("/(onboarding)/summary");
      }}
    >
      <TextInput
        style={styles.input}
        placeholder="Dein Name"
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={setValue}
        autoFocus
        returnKeyType="done"
      />
    </OnboardingScaffold>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: onboardingBorder,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: 16,
    color: colors.text,
    backgroundColor: onboardingSurface,
  },
}));
