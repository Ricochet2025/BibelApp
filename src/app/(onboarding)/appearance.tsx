import { useRouter } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { AppearanceChoices } from "../../components/AppearanceChoices";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { TextSizeChoices } from "../../components/onboarding/ProfileFields";
import { useOnboarding } from "../../context/OnboardingContext";
import { createThemedStyles, spacing } from "../../theme";

export default function AppearanceScreen() {
  const router = useRouter();
  const { data, setTextSize, updateChoices } = useOnboarding();
  const styles = useStyles();
  const next = () => router.push("/(onboarding)/source");
  return <ClassicStep step={8} title="Erscheinungsbild" onNext={next} onSkip={() => {
    updateChoices({ appearance: "system" }); setTextSize("medium"); next();
  }}>
    <Text accessibilityRole="header" style={styles.label}>Farbschema</Text>
    <AppearanceChoices value={data.appearance} onChange={(appearance) => updateChoices({ appearance })} />
    <Text accessibilityRole="header" style={[styles.label, styles.nextGroup]}>Schriftgröße</Text>
    <TextSizeChoices value={data.textSize} onChange={setTextSize} />
  </ClassicStep>;
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  label: { fontSize: 17, fontWeight: "600", color: colors.text, marginBottom: spacing.sm },
  nextGroup: { marginTop: spacing.md },
}));
