import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { classicTheme, createThemedStyles, useClassicScheme } from "../../theme";

export default function PhonePreviewMockup() {
  const scheme = useClassicScheme();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const [selected, select] = useState(0);
  const [motion, setMotion] = useState(false);
  const [float] = useState(() => new Animated.Value(0));
  const screens = [
    { title: "Tagesverse", source: scheme === "dark" ? require("../../../assets/onboarding/preview-today-dark.jpg") : require("../../../assets/onboarding/preview-today.jpg") },
    { title: "Bibelleser", source: scheme === "dark" ? require("../../../assets/onboarding/preview-reader-dark.jpg") : require("../../../assets/onboarding/preview-reader.jpg") },
    { title: "Bibliothek", source: scheme === "dark" ? require("../../../assets/onboarding/preview-library-dark.jpg") : require("../../../assets/onboarding/preview-library.jpg") },
  ];
  useEffect(() => {
    let active = true;
    const update = (reduced: boolean) => { if (active) setMotion(!reduced); };
    void AccessibilityInfo.isReduceMotionEnabled().then(update).catch(() => undefined);
    const listener = AccessibilityInfo.addEventListener("reduceMotionChanged", update);
    return () => { active = false; listener.remove(); };
  }, []);
  useEffect(() => {
    if (!motion) { float.setValue(0); return; }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: -5, duration: 2200, useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 2200, useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [float, motion]);
  const phoneWidth = Math.min(175, width * 0.42);
  return <View style={styles.stage}>
    <Animated.View style={[styles.phone, { width: phoneWidth, transform: [{ translateY: float }] }]}>
      <Image source={screens[selected].source} accessibilityLabel={`App-Ansicht: ${screens[selected].title}`}
        style={styles.display} resizeMode="cover" />
    </Animated.View>
    {screens.map((screen, index) => <Pressable key={screen.title} accessibilityRole="button"
      accessibilityState={{ selected: index === selected }} onPress={() => select(index)}
      style={[styles.badge, index === 1 ? styles.right : styles.left, { top: 32 + index * 75 }, selected === index && styles.active]}>
      <Text style={styles.badgeText}>{screen.title}</Text>
    </Pressable>)}
  </View>;
}
const useStyles = createThemedStyles(c => StyleSheet.create({
  stage: { alignSelf: "center", width: "100%", maxWidth: 350, alignItems: "center", paddingVertical: 10 },
  phone: { padding: 4, backgroundColor: c.text, borderRadius: 22, aspectRatio: 1206/2622, borderWidth: 1, borderColor: c.border },
  display: { width: "100%", height: "100%", borderRadius: 18 },
  badge: { position: "absolute", paddingHorizontal: 12, justifyContent: "center", minHeight: 44,
    backgroundColor: c.surface, borderRadius: 12, borderWidth: 1, borderColor: c.border },
  left: { left: 0 }, right: { right: 0 }, active: { backgroundColor: c.sage, borderColor: c.primary },
  badgeText: { color: c.primaryDark, fontFamily: classicTheme.serif, fontSize: 17 },
}));
