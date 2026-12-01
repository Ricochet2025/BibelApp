import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LogBox } from "react-native";
import { LibraryProvider } from "../context/LibraryContext";

// Dev-only LogBox toast hidden during active onboarding review; does not affect production builds.
LogBox.ignoreAllLogs(true);

export default function RootLayout() {
  return (
    <LibraryProvider>
      <Stack screenOptions={{ headerShown: false, statusBarHidden: true }} />
      <StatusBar hidden />
    </LibraryProvider>
  );
}
