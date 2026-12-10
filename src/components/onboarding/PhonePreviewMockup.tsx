import React, { useEffect, useState } from "react";
import { View, Text, Image, StyleSheet, Animated, Easing, useWindowDimensions } from "react-native";

const PHONE_ASPECT = 9 / 19.5;

type FeatureBadge = {
  key: string;
  icon: string;
  title: string;
  subtitle: string;
  position: { left?: number; right?: number; top: number };
  background: string;
  titleColor: string;
  subtitleColor: string;
};

export default function PhonePreviewMockup() {
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(windowWidth * 0.44, 190);
  const height = width / PHONE_ASPECT;
  const stageWidth = Math.min(windowWidth - 48, 360);

  const [entrance] = useState(() => new Animated.Value(0));
  const [float] = useState(() => new Animated.Value(0));
  const [badgeAnims] = useState(() => [0, 1, 2, 3].map(() => new Animated.Value(0)));

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    let cancelled = false;
    const pendingTimers: ReturnType<typeof setTimeout>[] = [];
    function runBadgeCycle() {
      if (cancelled) return;
      Animated.stagger(
        160,
        badgeAnims.map((anim) =>
          Animated.spring(anim, { toValue: 1, friction: 7, tension: 60, useNativeDriver: true })
        )
      ).start(() => {
        if (cancelled) return;
        pendingTimers.push(
          setTimeout(() => {
            if (cancelled) return;
            Animated.parallel(
              badgeAnims.map((anim) =>
                Animated.timing(anim, { toValue: 0, duration: 400, easing: Easing.in(Easing.cubic), useNativeDriver: true })
              )
            ).start(() => {
              if (cancelled) return;
              pendingTimers.push(setTimeout(runBadgeCycle, 500));
            });
          }, 2200)
        );
      });
    }
    const badgeCycleTimer = setTimeout(runBadgeCycle, 350);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    const loopTimer = setTimeout(() => loop.start(), 600);

    return () => {
      cancelled = true;
      clearTimeout(badgeCycleTimer);
      pendingTimers.forEach(clearTimeout);
      clearTimeout(loopTimer);
      loop.stop();
    };
  }, [entrance, float, badgeAnims]);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });

  const badges: FeatureBadge[] = [
    {
      key: "read",
      icon: "📖",
      title: "Bibel lesen",
      subtitle: "66 Bücher",
      position: { left: 0, top: height * 0.08 },
      background: "#1F2E22",
      titleColor: "#F3F1E7",
      subtitleColor: "rgba(243,241,231,0.65)",
    },
    {
      key: "verse",
      icon: "☀️",
      title: "Tägliche Verse",
      subtitle: "Jesaja 40,3",
      position: { right: 0, top: height * 0.24 },
      background: "#16211A",
      titleColor: "#F3F1E7",
      subtitleColor: "rgba(243,241,231,0.65)",
    },
    {
      key: "chat",
      icon: "💬",
      title: "KI-Bibel-Chat",
      subtitle: "Was bedeutet Gnade?",
      position: { left: 0, top: height * 0.54 },
      background: "#EDEAD8",
      titleColor: "#20261E",
      subtitleColor: "rgba(32,38,30,0.6)",
    },
    {
      key: "journal",
      icon: "✏️",
      title: "Dein Journal",
      subtitle: "Gebete & Gedanken",
      position: { right: 0, top: height * 0.74 },
      background: "#1F2E22",
      titleColor: "#F3F1E7",
      subtitleColor: "rgba(243,241,231,0.65)",
    },
  ];

  return (
    <Animated.View
      style={{
        width: stageWidth,
        alignItems: "center",
        opacity: entrance,
        transform: [
          { translateY: Animated.add(translateY, entrance.interpolate({ inputRange: [0, 1], outputRange: [18, 0] })) },
          { scale: entrance.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
        ],
      }}
    >
      <View style={{ zIndex: 1 }}>
        <View style={[styles.frame, { width: width + 16, height: height + 16, borderRadius: (width + 16) * 0.16 }]}>
          <View style={[styles.notch, { width: width * 0.32 }]} />
          <View style={[styles.screen, { width, height, borderRadius: width * 0.14 }]}>
            <Image
              source={require("../../../assets/onboarding/paywall-app-preview.jpg")}
              style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
              resizeMode="cover"
            />
          </View>
        </View>
        <View style={[styles.sideButton, styles.sideButtonLeftA]} />
        <View style={[styles.sideButton, styles.sideButtonLeftB]} />
        <View style={[styles.sideButton, styles.sideButtonRight]} />
      </View>

      {badges.map((badge, index) => (
        <Animated.View
          key={badge.key}
          style={[
            styles.badge,
            badge.position,
            {
              backgroundColor: badge.background,
              opacity: badgeAnims[index],
              transform: [
                { scale: badgeAnims[index].interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
                { translateY: badgeAnims[index].interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) },
              ],
            },
          ]}
        >
          <Text style={styles.badgeIcon}>{badge.icon}</Text>
          <View style={styles.badgeTextWrap}>
            <Text style={[styles.badgeTitle, { color: badge.titleColor }]} numberOfLines={1}>
              {badge.title}
            </Text>
            <Text style={[styles.badgeSubtitle, { color: badge.subtitleColor }]} numberOfLines={1}>
              {badge.subtitle}
            </Text>
          </View>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: "#1C1C1E",
    borderWidth: 1,
    borderColor: "#3A3A3C",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.45,
    shadowRadius: 30,
    elevation: 12,
  },
  notch: {
    position: "absolute",
    top: 10,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#000",
    zIndex: 2,
  },
  screen: {
    overflow: "hidden",
    backgroundColor: "#000",
  },
  sideButton: {
    position: "absolute",
    width: 3,
    borderRadius: 2,
    backgroundColor: "#2C2C2E",
  },
  sideButtonLeftA: { left: -3, top: "18%", height: 28 },
  sideButtonLeftB: { left: -3, top: "28%", height: 44 },
  sideButtonRight: { right: -3, top: "22%", height: 56 },
  badge: {
    position: "absolute",
    zIndex: 10,
    elevation: 20,
    flexDirection: "row",
    alignItems: "center",
    width: 124,
    overflow: "hidden",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  badgeIcon: { fontSize: 15, marginRight: 6 },
  badgeTextWrap: { flexShrink: 1, minWidth: 0 },
  badgeTitle: { fontSize: 11, fontWeight: "700" },
  badgeSubtitle: { fontSize: 9.5, marginTop: 1 },
});
