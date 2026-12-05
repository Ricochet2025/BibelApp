import { Platform } from "react-native";

export const colors = {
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
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const classicTheme = {
  id: "classic",
  name: "Classic",
  colors,
  spacing,
  serif: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, serif" }),
  textSizes: { small: 17, medium: 20, large: 25 },
} as const;

export type ReadingSize = keyof typeof classicTheme.textSizes;

export function readingFontSize(size?: ReadingSize | null) {
  return classicTheme.textSizes[size ?? "medium"] ?? classicTheme.textSizes.medium;
}
