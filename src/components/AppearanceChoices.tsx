import { View } from "react-native";
import { type AppearancePreference } from "../theme";
import { Choice } from "./onboarding/ClassicStep";

export const appearanceOptions = [
  { value: "system", label: "Systemeinstellung" },
  { value: "light", label: "Hell" },
  { value: "dark", label: "Dunkel" },
] as const;

export function AppearanceChoices({ value, onChange }: {
  value: AppearancePreference; onChange: (choice: AppearancePreference) => void;
}) {
  return <View accessibilityRole="radiogroup" accessibilityLabel="Farbschema">
    {appearanceOptions.map((option) => <Choice key={option.value} label={option.label}
      selected={value === option.value} onPress={() => onChange(option.value)} />)}
  </View>;
}
