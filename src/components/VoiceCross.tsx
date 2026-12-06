import { requireOptionalNativeModule } from "expo";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform, Text, View } from "react-native";
import { useColors } from "../theme";

export type VoiceEvent = { state?: "listening" | "speaking"; level?: number; utterance?: string; partial?: string; error?: string };
type Bridge = {
  start(): Promise<boolean>; stop(): Promise<void>; pause(): Promise<void>;
  play(audio: string): Promise<void>; listen(): Promise<void>;
  addListener(event: "voice", callback: (event: VoiceEvent) => void): { remove(): void };
};
export const voiceBridge = Platform.OS === "ios" ? requireOptionalNativeModule<Bridge>("VoiceConversation") : null;
export const toneColors = { warm: "#DAA04F", calm: "#83A493", reflective: "#A499BC", bright: "#EBC45E" };
export type Tone = keyof typeof toneColors;

export function VoiceCross({ tone, speaking }: { tone: Tone; speaking: boolean }) {
  const colors = useColors();
  const [level, setLevel] = useState(0);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const change = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => change.remove();
  }, []);
  useEffect(() => {
    if (!speaking || reduced) return;
    const sub = voiceBridge?.addListener("voice", e => { if (typeof e.level === "number") setLevel(e.level); });
    return () => sub?.remove();
  }, [speaking, reduced]);
  const power = speaking ? reduced ? 0.45 : level : 0;
  const glow = toneColors[tone];
  return <View accessible={false} importantForAccessibility="no-hide-descendants"
    style={{ height: 190, alignItems: "center", justifyContent: "center" }}>
    {[146, 104, 72].map((size, i) => <View key={size} style={{ position: "absolute", width: size, height: size, borderRadius: size / 2,
      backgroundColor: glow, opacity: 0.06 + i * 0.03 + power * 0.18, transform: [{ scale: 1 + power * 0.20 }] }} />)}
    <Text accessible={false} allowFontScaling={false} style={{ fontSize: 85, color: colors.primary, textShadowColor: glow,
      textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 4 + power * 14 }}>✝︎</Text>
  </View>;
}
