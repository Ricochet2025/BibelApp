import { Tabs } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ClassicIcon } from "../../components/ClassicIcon";
import { readingTabStyle } from "../../components/useReadingFocus";
import { colors } from "../../theme";

const tabs = [
  { name: "index", title: "Heute", icon: "today" },
  { name: "search", title: "Bibel", icon: "book" },
  { name: "chat", title: "Begleitung", icon: "chat" },
  { name: "bookmarks", title: "Sammlung", icon: "bookmark" },
  { name: "profil", title: "Profil", icon: "profile" },
] as const;

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textMuted,
      tabBarStyle: { borderTopColor: colors.border, backgroundColor: colors.background },
      tabBarLabelStyle: { fontWeight: "600", fontSize: 11 },
    }}>
      {tabs.map(({ name, title, icon }) =>
        <Tabs.Screen key={name} name={name} options={{
          title,
          ...(name === "index" && { tabBarStyle: readingTabStyle(bottom) }),
          tabBarIcon: ({ focused }) => <View style={{
            borderRadius: 16, paddingHorizontal: 10, paddingVertical: 2,
            backgroundColor: focused ? colors.sage : "transparent",
          }}><ClassicIcon name={icon} color={focused ? colors.primary : colors.textMuted} size={21} /></View>,
        }} />
      )}
      <Tabs.Screen name="favorites" options={{ href: null }} />
    </Tabs>
  );
}
