import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { LibraryProvider } from "../context/LibraryContext";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <LibraryProvider>
        <Stack screenOptions={{ headerShown: false, statusBarHidden: true }} />
        <StatusBar hidden />
      </LibraryProvider>
    </GestureHandlerRootView>
  );
}
