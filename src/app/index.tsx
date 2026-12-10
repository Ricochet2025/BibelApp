import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Redirect, type Href } from "expo-router";
import { getOnboardingDraft } from "../lib/onboardingDraft";
import { getOnboardingProfile } from "../lib/storage";
import { useColors } from "../theme";

export default function Index() {
  const colors = useColors();
  const [target, setTarget] = useState<Href | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    async function open() {
      const profile = await getOnboardingProfile();
      const path = profile ? "/(tabs)" as const : `/(onboarding)/${(await getOnboardingDraft()).step}` as const;
      if (current) setTarget(path);
    }
    void open().catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [attempt]);

  if (target) return <Redirect href={target} />;
  return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
    {error ? <Pressable accessibilityRole="button" onPress={() => { setError(false); setAttempt(n => n + 1); }} style={{ padding: 20 }}>
      <Text style={{ color: colors.text }}>Der gespeicherte Stand konnte nicht geladen werden.</Text>
      <Text style={{ color: colors.primary }}>Erneut versuchen</Text>
    </Pressable> : <ActivityIndicator color={colors.primary} />}
  </View>;
}
