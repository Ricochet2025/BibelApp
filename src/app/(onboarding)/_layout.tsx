import { Redirect, Stack, useSegments } from "expo-router";
import { OnboardingProvider } from "../../context/OnboardingContext";

const activeSteps = new Set(["welcome", "name", "goals", "denomination", "calendar", "interests", "appearance", "source"]);

export default function OnboardingLayout() {
  const segments = useSegments();
  const screen = segments[segments.length - 1];
  if (segments[0] === "(onboarding)" && !activeSteps.has(screen)) return <Redirect href="/(onboarding)/welcome" />;
  return <OnboardingProvider><Stack screenOptions={{ headerShown: false, statusBarHidden: true }} /></OnboardingProvider>;
}
