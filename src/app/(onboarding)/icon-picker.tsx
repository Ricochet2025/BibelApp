import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import OnboardingScaffold from "../../components/onboarding/OnboardingScaffold";
import { useOnboarding } from "../../context/OnboardingContext";
import { createThemedStyles, spacing } from "../../theme";

// Platzhalter-Icon-Stile – echte App-Icon-Assets kommen später vom Design.
const iconOptions = [
  { value: "klassisch", label: "Klassisch", background: "#4A362A" },
  { value: "pergament", label: "Pergament", background: "#F1E4C8" },
  { value: "morgenroete", label: "Morgenröte", background: "#D9A866" },
  { value: "nacht", label: "Nacht", background: "#201A14" },
  { value: "olive", label: "Olive", background: "#6E7456" },
  { value: "weiss", label: "Hell", background: "#FDFBF6" },
];

export default function IconPickerScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { data, setIconStyle } = useOnboarding();

  return (
    <OnboardingScaffold
      title="Welches App-Icon gefällt dir am besten?"
      subtitle="Nur eine erste Vorliebe – das fertige Icon kommt noch vom Design-Team."
      step={13}
      totalSteps={15}
      primaryLabel="Weiter"
      onPrimaryPress={() => router.push("/(onboarding)/lockscreen-intro")}
    >
      <View style={styles.grid}>
        {iconOptions.map((option) => {
          const selected = data.iconStyle === option.value;
          const isLight = option.background === "#FDFBF6" || option.background === "#F1E4C8";
          return (
            <Pressable
              key={option.value}
              style={styles.cell}
              onPress={() => setIconStyle(option.value)}
            >
              <View
                style={[
                  styles.icon,
                  { backgroundColor: option.background },
                  selected && styles.iconSelected,
                ]}
              >
                <Text style={[styles.cross, { color: isLight ? "#294B38" : "#F4E9D8" }]}>{"✝︎"}</Text>
                {selected ? (
                  <View style={styles.checkBadge}>
                    <Text style={styles.checkBadgeText}>✓</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.label}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </OnboardingScaffold>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  cell: { width: "31%", alignItems: "center" },
  icon: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  iconSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  cross: { fontSize: 32, fontWeight: "700" },
  checkBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBadgeText: { color: colors.light, fontSize: 11, fontWeight: "700" },
  label: { marginTop: spacing.xs, fontSize: 13, color: colors.textMuted, fontWeight: "600" },
}));
