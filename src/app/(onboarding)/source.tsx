import { Text } from "react-native";
import { ClassicStep, useFinishOnboarding } from "../../components/onboarding/ClassicStep";
import { SourceChoices, SyncChoice, TraditionSyncChoice } from "../../components/onboarding/ProfileFields";
import { useOnboarding } from "../../context/OnboardingContext";
import { profileQuestions } from "../../data/profileOptions";
import { spacing, useColors } from "../../theme";

export default function SourceScreen() {
  const colors = useColors();
  const { data, setSource, updateChoices } = useOnboarding();
  const { finish, saving, error } = useFinishOnboarding();
  return <ClassicStep step={8} title={profileQuestions.source} nextLabel="Zur Bibel"
    onNext={finish} busy={saving} error={error}>
    <SourceChoices value={data.source} onChange={setSource} />
    <Text accessibilityRole="header" style={{ fontSize: 19, fontWeight: "600", color: colors.text,
      marginTop: spacing.lg, marginBottom: spacing.sm }}>Profil synchronisieren</Text>
    <SyncChoice value={data.profileSyncEnabled} onChange={(enabled) => updateChoices({
      profileSyncEnabled: enabled, traditionsSyncEnabled: enabled && data.traditionsSyncEnabled,
    })} />
    {data.profileSyncEnabled && <TraditionSyncChoice value={data.traditionsSyncEnabled}
      onChange={(traditionsSyncEnabled) => updateChoices({ traditionsSyncEnabled })} />}
  </ClassicStep>;
}
