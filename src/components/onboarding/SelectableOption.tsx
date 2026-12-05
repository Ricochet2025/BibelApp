import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { createThemedStyles, spacing } from "../../theme";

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
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  label: { fontSize: 15, color: colors.text, fontWeight: "500" },
  labelSelected: { color: colors.light, fontWeight: "600" },
  description: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  descriptionSelected: { color: colors.light },
}));
