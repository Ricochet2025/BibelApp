import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import {
  createThemedStyles,
  spacing,
  onboardingAccent,
  onboardingAccentText,
  onboardingSurface,
  onboardingBorder,
} from "../../theme";

type Props = {
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
};

export default function SelectableOption({ label, description, selected, onPress }: Props) {
  const styles = useStyles();
  return (
    <Pressable style={[styles.option, selected && styles.optionSelected]} onPress={onPress}>
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
      {description ? (
        <Text style={[styles.description, selected && styles.descriptionSelected]}>
          {description}
        </Text>
      ) : null}
    </Pressable>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  option: {
    borderWidth: 1,
    borderColor: onboardingBorder,
    borderRadius: 12,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: onboardingSurface,
  },
  optionSelected: {
    borderColor: onboardingAccent,
    backgroundColor: onboardingAccent,
  },
  label: { fontSize: 15, color: colors.text, fontWeight: "500" },
  labelSelected: { color: onboardingAccentText, fontWeight: "600" },
  description: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  descriptionSelected: { color: onboardingAccentText },
}));
