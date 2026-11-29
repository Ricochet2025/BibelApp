import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, spacing } from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";

const sources = [
  "Instagram",
  "TikTok",
  "Freund:innen / Familie",
  "App Store",
  "Gemeinde / Kirche",
  "Sonstiges",
];

export default function SourceScreen() {
  const router = useRouter();
  const { data, setSource } = useOnboarding();
  const [selected, setSelected] = useState(data.source);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Wie bist du auf uns aufmerksam geworden?</Text>
        {sources.map((source) => (
          <Pressable
            key={source}
            style={[styles.option, selected === source && styles.optionSelected]}
            onPress={() => setSelected(source)}
          >
            <Text
              style={[
                styles.optionText,
                selected === source && styles.optionTextSelected,
              ]}
            >
              {source}
            </Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        style={[styles.button, !selected && styles.buttonDisabled]}
        disabled={!selected}
        onPress={() => {
          setSource(selected);
          router.push("/(onboarding)/notification-setup");
        }}
      >
        <Text style={styles.buttonText}>Weiter</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "space-between",
    padding: spacing.lg,
  },
  content: { flex: 1, justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "700", color: colors.text, marginBottom: spacing.lg },
  option: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  optionText: { fontSize: 15, color: colors.text },
  optionTextSelected: { color: "#fff", fontWeight: "600" },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
