import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Image,
  type ImageSourcePropType,
  type LayoutChangeEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useCanGoBack } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import SkyBackground from "./SkyBackground";
import { spacing } from "../../theme";

type Props = {
  eyebrow?: string;
  title?: string;
  compactTitle?: boolean;
  subtitle?: string;
  hint?: string;
  buttonLabel?: string;
  onContinue: () => void;
  backgroundImage?: ImageSourcePropType;
  // Natural height/width of backgroundImage, used to crop it against a focal point.
  backgroundImageAspectRatio?: number;
  // 0 = show the top of the image, 1 = show the bottom, 0.5 = centered (default).
  backgroundImageFocalY?: number;
  // Extra zoom on top of the cover crop (1 = no extra zoom).
  backgroundImageZoom?: number;
  // Flex ratio of empty space above the text vs. below it (before the button).
  // Higher topSpacerFlex pushes the text block further down the screen.
  topSpacerFlex?: number;
  bottomSpacerFlex?: number;
};

// Full-bleed "section divider" screen between groups of onboarding questions.
export default function SectionIntro({
  eyebrow,
  title,
  compactTitle,
  subtitle,
  hint,
  buttonLabel = "Weiter",
  onContinue,
  backgroundImage,
  backgroundImageAspectRatio,
  backgroundImageFocalY = 0.5,
  backgroundImageZoom = 1,
  topSpacerFlex = 3,
  bottomSpacerFlex = 1,
}: Props) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const [frame, setFrame] = useState({ width: 0, height: 0 });

  function onFrameLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setFrame({ width, height });
  }

  let imageStyle: { position: "absolute"; left: number; width: number; height: number; top: number } | null =
    null;
  if (backgroundImageAspectRatio && frame.width && frame.height) {
    // True "cover": pick whichever dimension (width- or height-driven) fully
    // fills the frame, then apply the extra zoom on top of that.
    const coverWidth =
      Math.max(frame.width, frame.height / backgroundImageAspectRatio) * backgroundImageZoom;
    const coverHeight = coverWidth * backgroundImageAspectRatio;
    const excessX = coverWidth - frame.width;
    const excessY = coverHeight - frame.height;
    imageStyle = {
      position: "absolute",
      left: -excessX / 2,
      width: coverWidth,
      height: coverHeight,
      top: -excessY * backgroundImageFocalY,
    };
  }

  const backButton = (
    <View style={styles.header}>
      {canGoBack ? (
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.backButton}>
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
      ) : (
        <View style={styles.backButton} />
      )}
    </View>
  );

  if (backgroundImage) {
    return (
      <View style={styles.imageBackground} onLayout={onFrameLayout}>
        <Image
          source={backgroundImage}
          style={imageStyle ?? styles.image}
          resizeMode={imageStyle ? "stretch" : "cover"}
        />
        <LinearGradient
          colors={["transparent", "rgba(20,16,10,0.35)", "rgba(15,12,8,0.88)"]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView style={styles.container}>
          {backButton}
          <View style={[styles.imageSpacer, { flex: topSpacerFlex }]} />
          <View style={styles.bottomContent}>
            {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
            {title ? (
              <Text style={[styles.title, compactTitle && styles.titleCompact]}>{title}</Text>
            ) : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            {hint ? <Text style={styles.hint}>{hint}</Text> : null}
          </View>
          <View style={[styles.belowContentSpacer, { flex: bottomSpacerFlex }]} />
          <Pressable style={styles.button} onPress={onContinue}>
            <Text style={styles.buttonText}>{buttonLabel}</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <SkyBackground>
      <SafeAreaView style={styles.container}>
        {backButton}
        <View style={styles.content}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        <Pressable style={styles.button} onPress={onContinue}>
          <Text style={styles.buttonText}>{buttonLabel}</Text>
        </Pressable>
      </SafeAreaView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  imageBackground: { flex: 1, overflow: "hidden" },
  image: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" },
  imageSpacer: { flex: 3 },
  bottomContent: { marginBottom: spacing.lg },
  belowContentSpacer: { flex: 1 },
  header: { height: 28, justifyContent: "center" },
  backButton: { width: 28, height: 28, justifyContent: "center" },
  backIcon: { fontSize: 26, color: "rgba(255,248,236,0.9)", fontWeight: "600" },
  content: { flex: 1, justifyContent: "center" },
  eyebrow: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2,
    color: "rgba(255,255,255,0.7)",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "700",
    color: "#FFF8EC",
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    marginBottom: spacing.sm,
  },
  titleCompact: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "500",
    fontFamily: Platform.select({ ios: "System", android: "sans-serif", default: "system-ui" }),
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
    color: "rgba(255,248,236,0.8)",
  },
  hint: {
    fontSize: 12,
    lineHeight: 17,
    color: "rgba(255,248,236,0.6)",
    marginBottom: spacing.sm,
  },
  button: {
    backgroundColor: "#FFF8EC",
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#2E2117", fontSize: 16, fontWeight: "700" },
});
