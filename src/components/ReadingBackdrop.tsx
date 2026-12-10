import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, StyleSheet, View } from "react-native";
import { ClassicArtwork } from "./ClassicArtwork";
import type { Artwork } from "../data/classicArtwork";

export function ReadingBackdrop({ art }: { art: Artwork }) {
  const [base, setBase] = useState(art);
  const [fade] = useState(() => new Animated.Value(0));
  const reduced = useRef(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      reduced.current = v;
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (v) => {
      reduced.current = v;
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    fade.setValue(0);
    const transition = Animated.timing(fade, {
      toValue: 1,
      duration: reduced.current ? 0 : 520,
      useNativeDriver: true,
    });
    transition.start(({ finished }) => {
      if (finished) setBase(art);
    });
    return () => transition.stop();
  }, [art, fade]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <ClassicArtwork artwork={base} />
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]}>
        <ClassicArtwork artwork={art} />
      </Animated.View>
    </View>
  );
}
