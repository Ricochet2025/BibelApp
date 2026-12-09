import { createContext, useContext, useLayoutEffect } from "react";
import { Platform } from "react-native";

const lightColors = {
  background: "#F9F6ED",
  surface: "#FFFCF5",
  primary: "#294B38",
  primaryDark: "#1E3829",
  accent: "#8B622C",
  text: "#24362B",
  textMuted: "#596459",
  border: "#D8D6C8",
  danger: "#984231",
  sage: "#E5EBDD",
  paper: "#F2E9D7",
  light: "#FFF9EC",
  imageText: "#FFFAEF",
  imageBackground: "#1E3829",
  imageVeil: "transparent",
};

export type ClassicColors = typeof lightColors;
export type ClassicScheme = "light" | "dark";
export type AppearancePreference = "system" | ClassicScheme;

const darkColors: ClassicColors = {
  background: "#151C18",
  surface: "#202A23",
  primary: "#B7D1B5",
  primaryDark: "#D6E4CD",
  accent: "#E1BB80",
  text: "#EBECE0",
  textMuted: "#B1BDAD",
  border: "#707D70",
  danger: "#F4AB95",
  sage: "#2C3B30",
  paper: "#353128",
  light: "#172319",
  imageText: lightColors.imageText,
  imageBackground: lightColors.imageBackground,
  imageVeil: "rgba(9, 17, 15, 0.34)",
};

export const classicPalettes = { light: lightColors, dark: darkColors };
export const ClassicSchemeContext = createContext<ClassicScheme>("light");
export const AppearancePreviewContext = createContext<(mode: AppearancePreference | undefined) => void>(() => {});

export function useClassicScheme() {
  return useContext(ClassicSchemeContext);
}

export function useColors() {
  return classicPalettes[useClassicScheme()];
}

export function createThemedStyles<T>(makeStyles: (palette: ClassicColors) => T) {
  const styles = { light: makeStyles(lightColors), dark: makeStyles(darkColors) };
  return function useThemedStyles() {
    return styles[useClassicScheme()];
  };
}

// Preview a draft throughout the interface. Leaving the editor restores the saved choice.
export function useAppearancePreview(mode?: AppearancePreference) {
  const preview = useContext(AppearancePreviewContext);
  useLayoutEffect(() => {
    if (mode === undefined) return;
    preview(mode);
    return () => preview(undefined);
  }, [mode, preview]);
}

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const classicTheme = {
  id: "classic",
  name: "Classic",
  spacing,
  serif: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, serif" }),
  textSizes: { small: 17, medium: 20, large: 25 },
} as const;

// Dedicated accent for the onboarding flow (questions + paywall), independent of
// the app-wide light/dark palette so it stays orange/brown regardless of scheme.
export const onboardingAccent = "#D9A441";
export const onboardingAccentText = "#241C0C";
// Warm near-black background for the onboarding flow, matching the verse/paywall
// screens — the app-wide dark palette's green-tinted background (#151C18) is a
// holdover from its green accent and clashes now that onboarding uses orange/brown.
export const onboardingBackground = "#171009";
export const onboardingSurface = "#241B13";
export const onboardingBorder = "#82735F";

export type ReadingSize = keyof typeof classicTheme.textSizes;

export function readingFontSize(size?: ReadingSize | null) {
  return classicTheme.textSizes[size ?? "medium"] ?? classicTheme.textSizes.medium;
}
