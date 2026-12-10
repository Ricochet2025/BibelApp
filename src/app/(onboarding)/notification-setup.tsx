import { router } from "expo-router";
import { Platform, Text } from "react-native";
import { ReminderChoices } from "../../components/ReminderChoices";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { useColors } from "../../theme";

export default function NotificationSetup() {
  const colors = useColors();
  const next = () => router.push("/(onboarding)/bible-chat-demo");
  return <ClassicStep step={20} title="Wann möchtest du erinnert werden?"
    detail="Wähle einen Tagesvers, eine Andacht oder eine Lektion und speichere deinen Zeitplan. Du kannst ihn unter „Mein Weg“ jederzeit ändern."
    onNext={next} onSkip={next}>
    {Platform.OS === "web" ? <Text style={{ color: colors.textMuted }}>Zeitpläne kannst du in der mobilen App einrichten.</Text> : <ReminderChoices />}
  </ClassicStep>;
}
