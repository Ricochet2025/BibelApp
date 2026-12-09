import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useLayoutEffect, useMemo, useState } from "react";
import { Appearance, LogBox, Platform, useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { LibraryProvider } from "../context/LibraryContext";
import { useWidgetCalendar } from "../lib/dailyVerseWidget";
import { useProfile } from "../lib/profile";
import { configurePurchases } from "../lib/purchases";
import { AppearancePreviewContext, ClassicSchemeContext, classicPalettes, type AppearancePreference } from "../theme";

configurePurchases();

export default function RootLayout() {
  const profile = useProfile();
  useWidgetCalendar(profile?.calendar);
  const saved = profile?.appearance ?? "system";
  const [preview, setPreview] = useState<AppearancePreference>();
  const choice = preview ?? saved;
  const system = useColorScheme();
  const scheme = choice === "system" ? system ?? "light" : choice;
  const colors = classicPalettes[scheme];
  const navigationTheme = useMemo(() => {
    const base = scheme === "dark" ? DarkTheme : DefaultTheme;
    return { ...base, colors: { ...base.colors, primary: colors.primary, background: colors.background,
      card: colors.surface, text: colors.text, border: colors.border, notification: colors.accent } };
  }, [colors, scheme]);

  useLayoutEffect(() => {
    if (Platform.OS !== "web") Appearance.setColorScheme(choice === "system" ? "auto" : choice);
  }, [choice]);
  useLayoutEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.documentElement.style.colorScheme = scheme;
      document.documentElement.style.backgroundColor = colors.background;
    }
  }, [colors, scheme]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppearancePreviewContext.Provider value={setPreview}>
        <ClassicSchemeContext.Provider value={scheme}>
          <ThemeProvider value={navigationTheme}>
            <LibraryProvider>
              <Stack screenOptions={{ headerShown: false, statusBarHidden: true, contentStyle: { backgroundColor: colors.background } }} />
              <StatusBar hidden style={scheme === "dark" ? "light" : "dark"} />
            </LibraryProvider>
          </ThemeProvider>
        </ClassicSchemeContext.Provider>
      </AppearancePreviewContext.Provider>
    </GestureHandlerRootView>
  );
}
