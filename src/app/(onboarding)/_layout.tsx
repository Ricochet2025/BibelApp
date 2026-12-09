import { Stack } from "expo-router";
import { OnboardingProvider } from "../../context/OnboardingContext";
import { ClassicSchemeContext } from "../../theme";

export default function OnboardingLayout() {
  return (
    <ClassicSchemeContext.Provider value="dark">
      <OnboardingProvider>
        <Stack screenOptions={{ headerShown: false, statusBarHidden: true }} />
      </OnboardingProvider>
    </ClassicSchemeContext.Provider>
  );
}
