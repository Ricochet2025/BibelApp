import React, { useEffect, useState } from "react";
import { View, Image, StyleSheet, Animated, Easing, useWindowDimensions } from "react-native";

const PHONE_ASPECT = 9 / 19.5;

export default function PhonePreviewMockup() {
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(windowWidth * 0.62, 260);
  const height = width / PHONE_ASPECT;

  const [entrance] = useState(() => new Animated.Value(0));
  const [float] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [entrance, float]);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });

  return (
    <Animated.View
      style={{
        opacity: entrance,
        transform: [
          { translateY: Animated.add(translateY, entrance.interpolate({ inputRange: [0, 1], outputRange: [18, 0] })) },
          { scale: entrance.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
          { perspective: 900 },
          { rotateY: "-5deg" },
          { rotateX: "2deg" },
        ],
      }}
    >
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
});
