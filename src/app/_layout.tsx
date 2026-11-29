import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LibraryProvider } from "../context/LibraryContext";

export default function RootLayout() {
  return (
    <LibraryProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
    </LibraryProvider>
  );
}
