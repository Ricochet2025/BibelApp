import { Redirect, Stack, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { OnboardingProvider, useOnboarding } from "../../context/OnboardingContext";
import { useProfile } from "../../lib/profile";
import { isOnboardingStep } from "../../lib/onboardingDraft";
import { useColors } from "../../theme";

function Flow() {
  const colors = useColors();
  const segments = useSegments();
  const profile = useProfile();
  const screen = segments[segments.length - 1];
  const { ready, data, setStep, draftError, retryDraft } = useOnboarding();
  const needsDemo = screen.startsWith("paywall-") && !data.demoListened;
  useEffect(() => {
    if (!profile && ready && !needsDemo && isOnboardingStep(screen)) setStep(screen);
  }, [profile, screen, ready, needsDemo, setStep]);

  if (profile) return <Redirect href="/(tabs)" />;
  if (!ready || draftError) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
    {draftError ? <Pressable accessibilityRole="button" onPress={() => void retryDraft().catch(() => undefined)} style={{ padding: 20 }}>
      <Text style={{ color: colors.text }}>{draftError}</Text><Text style={{ color: colors.primary }}>Erneut versuchen</Text>
    </Pressable> : <ActivityIndicator color={colors.primary} />}
  </View>;
  if (segments[0] === "(onboarding)" && !isOnboardingStep(screen)) return <Redirect href="/(onboarding)/welcome" />;
  if (needsDemo) return <Redirect href="/(onboarding)/bible-chat-demo" />;
  return <Stack screenOptions={{ headerShown: false, statusBarHidden: true, contentStyle: { backgroundColor: colors.background } }} />;
}

export default function OnboardingLayout() {
  return <OnboardingProvider><Flow /></OnboardingProvider>;
}
