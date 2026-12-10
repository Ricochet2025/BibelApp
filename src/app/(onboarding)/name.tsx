import { useRouter } from "expo-router";
import { TextInput } from "react-native";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { useOnboarding } from "../../context/OnboardingContext";
import { profileQuestions } from "../../data/profileOptions";
import { useClassicScheme, useColors } from "../../theme";

export default function NameScreen() {
  const colors = useColors();
  const scheme = useClassicScheme();
  const router = useRouter();
  const { data, setName } = useOnboarding();
  const next = () => router.push("/(onboarding)/summary");
  return <ClassicStep step={3} title={profileQuestions.name}
    detail="So können wir dich persönlich ansprechen."
    onNext={next} onSkip={() => { setName(""); next(); }}>
    <TextInput value={data.name} onChangeText={setName} placeholder="Vorname oder Spitzname" accessibilityLabel="Vorname oder Spitzname"
      keyboardAppearance={scheme} selectionColor={colors.primary} maxLength={60} placeholderTextColor={colors.textMuted} returnKeyType="done" onSubmitEditing={next}
      style={{ borderColor: colors.border, borderWidth: 1, borderRadius: 10,
        padding: 14, color: colors.text, fontSize: 17, backgroundColor: colors.surface }} />
  </ClassicStep>;
}
