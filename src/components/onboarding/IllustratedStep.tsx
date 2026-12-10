import { useRouter, type Href } from "expo-router";
import { Image, type ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { classicTheme, createThemedStyles, spacing } from "../../theme";
import { useOnboardingBack } from "./ClassicStep";

type Props = {
  source: ImageSourcePropType;
  title: string;
  detail?: string;
  next: Href;
  step: number;
};

export function IllustratedStep({ source, title, detail, next, step }: Props) {
  const styles = useStyles();
  const router = useRouter();
  const back = useOnboardingBack(step);
  return <View style={styles.page}>
    <Image source={source} accessible={false} resizeMode="cover" style={styles.art} />
    <View style={styles.shade} pointerEvents="none" />
    <SafeAreaView style={styles.safe}>
      {step > 1 && <Pressable accessibilityRole="button" accessibilityLabel="Vorheriger Schritt" style={styles.back}
        onPress={back}>
        <Text style={styles.backLabel}>‹</Text>
      </Pressable>}
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.panel}>
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          {detail && <Text style={styles.detail}>{detail}</Text>}
          <Pressable accessibilityRole="button" style={styles.button} onPress={() => router.push(next)}>
            <Text style={styles.label}>Weiter</Text><Text accessible={false} style={styles.label}>→</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  </View>;
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.imageBackground },
  art: { position: "absolute", width: "100%", height: "100%" },
  shade: { ...StyleSheet.absoluteFill, backgroundImage: "linear-gradient(to bottom, transparent 20%, rgba(12,26,18,0.12) 48%, rgba(12,26,18,0.94) 100%)" },
  safe: { flex: 1 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center",
    alignSelf: "flex-start", marginHorizontal: spacing.lg, marginTop: spacing.sm, backgroundColor: "rgba(12,26,18,0.72)" },
  backLabel: { fontSize: 28, lineHeight: 32, color: colors.imageText },
  content: { flexGrow: 1, justifyContent: "flex-end", padding: spacing.lg },
  panel: { alignSelf: "center", width: "100%", maxWidth: 570, gap: spacing.sm },
  title: { fontFamily: classicTheme.serif, fontSize: 40, lineHeight: 47, color: colors.imageText,
    textShadowColor: "#142018", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 5 },
  detail: { fontSize: 17, lineHeight: 24, color: colors.imageText },
  button: { minHeight: 52, borderRadius: 12, marginTop: spacing.md, backgroundColor: colors.primary,
    paddingHorizontal: 18, paddingVertical: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 16, fontWeight: "700", color: colors.light },
}));
