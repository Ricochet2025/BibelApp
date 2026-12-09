import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Animated, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { spacing } from "../../theme";

type Props = {
  verse: string;
  reference: string;
  onContinue: () => void;
};

const TYPE_SPEED_MS = 28;

// Dunkler "Atempause"-Screen zwischen den Frageblöcken: Bibelvers wird wie auf einer
// Schreibmaschine Buchstabe für Buchstabe eingeblendet.
export default function TypewriterVerse({ verse, reference, onContinue }: Props) {
  const [shownChars, setShownChars] = useState(0);
  const [footerOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (shownChars >= verse.length) {
      Animated.timing(footerOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
      return;
    }
    const timeout = setTimeout(() => {
      const nextChar = verse[shownChars];
      if (nextChar && nextChar !== " ") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
      }
      setShownChars((c) => c + 1);
    }, TYPE_SPEED_MS);
    return () => clearTimeout(timeout);
  }, [shownChars, verse, footerOpacity]);

  const done = shownChars >= verse.length;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <Pressable style={styles.content} onPress={() => setShownChars(verse.length)}>
          <Text style={styles.verse}>
            {verse.slice(0, shownChars)}
            {!done && <Text style={styles.cursor}>|</Text>}
          </Text>
          <Animated.Text style={[styles.reference, { opacity: footerOpacity }]}>
            — {reference}
          </Animated.Text>
        </Pressable>
        <Animated.View style={{ opacity: footerOpacity }}>
          <Pressable style={styles.button} onPress={onContinue} disabled={!done}>
            <Text style={styles.buttonText}>Weiter</Text>
          </Pressable>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#171009" },
  safeArea: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    justifyContent: "space-between",
  },
  content: { flex: 1, justifyContent: "center" },
  verse: {
    fontSize: 26,
    lineHeight: 36,
    color: "#F4E9D8",
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    fontStyle: "italic",
  },
  cursor: { color: "#D9A866" },
  reference: {
    marginTop: spacing.lg,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 1,
    color: "rgba(244,233,216,0.65)",
  },
  button: {
    backgroundColor: "#F4E9D8",
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: { color: "#201A14", fontSize: 16, fontWeight: "700" },
});
