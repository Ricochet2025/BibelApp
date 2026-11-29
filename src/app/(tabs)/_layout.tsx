import React from "react";
import { Tabs } from "expo-router";
import { Text } from "react-native";
import { colors } from "../../theme";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Lesen", tabBarIcon: () => <Text style={{ fontSize: 18 }}>📖</Text> }}
      />
      <Tabs.Screen
        name="search"
        options={{ title: "Suche", tabBarIcon: () => <Text style={{ fontSize: 18 }}>🔍</Text> }}
      />
      <Tabs.Screen
        name="bookmarks"
        options={{ title: "Lesezeichen", tabBarIcon: () => <Text style={{ fontSize: 18 }}>🔖</Text> }}
      />
      <Tabs.Screen
        name="favorites"
        options={{ title: "Favoriten", tabBarIcon: () => <Text style={{ fontSize: 18 }}>♡</Text> }}
      />
    </Tabs>
  );
}
