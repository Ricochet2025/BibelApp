import { Tabs } from "expo-router";
import { View } from "react-native";
import { ClassicIcon } from "../../components/ClassicIcon";
import { colors } from "../../theme";

const tabs = [
  { name: "index", title: "Heute", icon: "today" },
  { name: "search", title: "Suche", icon: "search" },
  { name: "chat", title: "Begleitung", icon: "chat" },
  { name: "bookmarks", title: "Sammlung", icon: "bookmark" },
  { name: "profil", title: "Profil", icon: "profile" },
] as const;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textMuted,
      tabBarStyle: { borderTopColor: colors.border, backgroundColor: colors.background },
      tabBarLabelStyle: { fontWeight: "600", fontSize: 11 },
    }}>
      {tabs.map(({ name, title, icon }) =>
        <Tabs.Screen key={name} name={name} options={{
          title,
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
