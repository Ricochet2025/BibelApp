import { requireOptionalNativeModule } from "expo";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, Text, View } from "react-native";
import { useColors } from "../theme";

export type VoiceEvent = { reading?: boolean; state?: "listening" | "speaking"; level?: number; utterance?: string; partial?: string; error?: string };
type Bridge = {
  start(): Promise<boolean>; stop(): Promise<void>; pause(): Promise<void>;
  keepRecording(audio: string): Promise<string>; clearRecordings(): Promise<void>;
  play(recording: string): Promise<void>;
  readAloud(text: string, recording: string | null): Promise<void>; listen(): Promise<void>;
  addListener(event: "voice", callback: (event: VoiceEvent) => void): { remove(): void };
};
export const voiceBridge = Platform.OS === "ios" ? requireOptionalNativeModule<Bridge>("VoiceConversation") : null;
export const toneColors = { warm: "#DAA04F", calm: "#83A493", reflective: "#A499BC", bright: "#EBC45E" };
export type Tone = keyof typeof toneColors;

export function VoiceCross({ tone, speaking, thinking }: { tone: Tone; speaking: boolean; thinking: boolean }) {
  const colors = useColors();
  const [rotation] = useState(() => new Animated.Value(0));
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
  useEffect(() => {
    rotation.setValue(0);
    if (!thinking || reduced) return;
    const orbit = Animated.loop(Animated.timing(rotation, { toValue: 1, duration: 1800, easing: Easing.linear, useNativeDriver: true, isInteraction: false }));
    orbit.start();
    return () => orbit.stop();
  }, [thinking, reduced, rotation]);
  const power = speaking ? reduced ? 0.45 : level : 0;
  const glow = toneColors[tone];
  return <View accessible={false} importantForAccessibility="no-hide-descendants"
    style={{ height: 190, alignItems: "center", justifyContent: "center" }}>
    {[146, 104, 72].map((size, i) => <View key={size} style={{ position: "absolute", width: size, height: size, borderRadius: size / 2,
      backgroundColor: glow, opacity: 0.06 + i * 0.03 + power * 0.18, transform: [{ scale: 1 + power * 0.20 }] }} />)}
    {thinking && <Animated.View pointerEvents="none" style={{ position: "absolute", width: 154, height: 154, alignItems: "center",
      transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }] }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent, shadowColor: glow,
        shadowRadius: 7, shadowOpacity: 1, shadowOffset: { width: 0, height: 0 } }} />
    </Animated.View>}
    <Text accessible={false} allowFontScaling={false} style={{ fontSize: 85, color: colors.primary, textShadowColor: glow,
      textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 4 + power * 14 }}>✝︎</Text>
  </View>;
}
