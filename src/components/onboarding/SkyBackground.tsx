import React from "react";
import { View, StyleSheet } from "react-native";
import { useClassicScheme, useColors, onboardingBackground } from "../../theme";

type Props = {
  children: React.ReactNode;
  topColor?: string;
  bottomColor?: string;
};

function hexToRgb(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function lerp(a: number, b: number, t: number) {
  return Math.round(a + (b - a) * t);
}

function bandColors(top: string, bottom: string, count: number) {
  const c1 = hexToRgb(top);
  const c2 = hexToRgb(bottom);
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return `rgb(${lerp(c1.r, c2.r, t)}, ${lerp(c1.g, c2.g, t)}, ${lerp(c1.b, c2.b, t)})`;
  });
}

const BAND_COUNT = 28;

// Dawn-sky gradient built from plain Views (no native gradient module required).
export default function SkyBackground({
  children,
  topColor = "#2E2117",
  bottomColor = "#F4D9A0",
}: Props) {
  const dark = useClassicScheme() === "dark";
  const colors = useColors();
  const bands = bandColors(dark ? onboardingBackground : topColor, dark ? colors.sage : bottomColor, BAND_COUNT);

  return (
    <View style={styles.wrapper}>
      <View style={StyleSheet.absoluteFill}>
        {bands.map((color, i) => (
          <View key={i} style={{ flex: 1, backgroundColor: color }} />
        ))}
      </View>
      <View style={[styles.glow, dark && styles.nightGlow]} pointerEvents="none" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  glow: {
    position: "absolute",
    alignSelf: "center",
    top: "24%",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(255, 221, 170, 0.28)",
  },
  nightGlow: { opacity: 0.2 },
});
