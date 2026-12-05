import React from "react";
import { View, Text, StyleSheet, Pressable, Platform, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { spacing } from "../../theme";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.background}>
      <Image
        source={require("../../../assets/onboarding/welcome-jesus.webp")}
        style={styles.image}
        resizeMode="cover"
      />
      <LinearGradient
        colors={["transparent", "rgba(20,16,10,0.35)", "rgba(15,12,8,0.88)"]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.eyebrow}>BIBEL · APP</Text>
          <Text style={styles.title}>Näher bei{"\n"}Gottes Wort</Text>
          <Text style={styles.subtitle}>
            Dein Begleiter für Bibellese, Gebet{"\n"}und geistliches Wachstum.
          </Text>
        </View>
        <View style={styles.footer}>
          <Pressable style={styles.button} onPress={() => router.push("/(onboarding)/intro")}>
            <Text style={styles.buttonText}>Weiter</Text>
          </Pressable>
          <Text style={styles.legal}>
            Mit „Weiter&rdquo; akzeptierst du unsere{" "}
            <Text style={styles.legalLink}>AGB</Text> und{" "}
            <Text style={styles.legalLink}>Datenschutzerklärung</Text>.
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, overflow: "hidden" },
  image: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" },
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  content: {
    flex: 1,
    justifyContent: "flex-end",
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2,
    color: "rgba(255,255,255,0.75)",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 42,
    lineHeight: 48,
    fontWeight: "700",
    color: "#FFF8EC",
    fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "serif" }),
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
    color: "rgba(255,248,236,0.85)",
  },
  footer: {
    gap: spacing.sm,
  },
  button: {
    backgroundColor: "#FFF8EC",
    borderRadius: 16,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonText: {
    color: "#2E2117",
    fontSize: 16,
    fontWeight: "700",
  },
  legal: {
    fontSize: 12,
    lineHeight: 17,
    textAlign: "center",
    color: "rgba(255,248,236,0.65)",
  },
  legalLink: {
    textDecorationLine: "underline",
    color: "rgba(255,248,236,0.9)",
  },
});
