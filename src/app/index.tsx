import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { getOnboardingProfile } from "../lib/storage";
import { useColors } from "../theme";

export default function Index() {
  const colors = useColors();
  const [target, setTarget] = useState<"/(onboarding)/welcome" | "/(tabs)" | null>(null);

  useEffect(() => {
    getOnboardingProfile().then((profile) => {
      setTarget(profile ? "/(tabs)" : "/(onboarding)/welcome");
    });
  }, []);

  if (!target) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return <Redirect href={target} />;
}
