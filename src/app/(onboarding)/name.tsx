import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, spacing } from "../../theme";
import { useOnboarding } from "../../context/OnboardingContext";

export default function NameScreen() {
  const router = useRouter();
  const { data, setName } = useOnboarding();
  const [value, setValue] = useState(data.name);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Wie möchtest du genannt werden?</Text>
        <TextInput
          style={styles.input}
          placeholder="Dein Name"
          placeholderTextColor={colors.textMuted}
          value={value}
          onChangeText={setValue}
          autoFocus
        />
      </View>
      <Pressable
        style={[styles.button, !value.trim() && styles.buttonDisabled]}
        disabled={!value.trim()}
        onPress={() => {
          setName(value.trim());
          router.push("/(onboarding)/source");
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
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
