import { Redirect, Stack, useSegments } from "expo-router";
import { OnboardingProvider } from "../../context/OnboardingContext";
import { useColors } from "../../theme";

const activeSteps = new Set(["welcome", "name", "goals", "denomination", "calendar", "interests", "translation", "appearance", "source"]);

export default function OnboardingLayout() {
  const colors = useColors();
  const segments = useSegments();
  const screen = segments[segments.length - 1];
  if (segments[0] === "(onboarding)" && !activeSteps.has(screen)) return <Redirect href="/(onboarding)/welcome" />;
  return <OnboardingProvider><Stack screenOptions={{
    headerShown: false, statusBarHidden: true, contentStyle: { backgroundColor: colors.background },
  }} /></OnboardingProvider>;
}
