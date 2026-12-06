import { router } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { classicTheme, createThemedStyles, spacing } from "../theme";

export function FigureBack({ fallback, label }: { fallback: "/figuren" | "/(tabs)/search"; label: string }) {
  const styles = useFigureStyles();
  return <Pressable accessibilityRole="button" onPress={() => router.canGoBack() ? router.back() : router.replace(fallback)} style={styles.action}>
    <Text style={styles.actionLabel}>‹ {label}</Text>
  </Pressable>;
}

export const useFigureStyles = createThemedStyles((colors) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  column: { flex: 1, width: "100%", maxWidth: 740, alignSelf: "center" },
  controls: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, gap: spacing.sm },
  action: { minHeight: 44, alignSelf: "flex-start", justifyContent: "center", paddingHorizontal: spacing.lg },
  actionLabel: { fontSize: 16, fontWeight: "600", color: colors.primary },
  title: { fontFamily: classicTheme.serif, fontSize: 34, color: colors.primary },
  sectionTitle: { flexShrink: 1, fontFamily: classicTheme.serif, fontSize: 25, color: colors.primary },
  input: { paddingHorizontal: spacing.md, paddingVertical: 11, minHeight: 46, borderRadius: 10,
    borderWidth: 1, borderColor: colors.border, color: colors.text, backgroundColor: colors.surface, fontSize: 16 },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  count: { color: colors.textMuted, fontSize: 14, paddingVertical: spacing.sm },
  empty: { color: colors.textMuted, fontSize: 16, lineHeight: 23, paddingVertical: spacing.md, alignSelf: "center" },
  personRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  avatar: { width: 68, height: 68, borderRadius: 8, backgroundColor: colors.paper },
  personText: { flex: 1, gap: spacing.xs },
  name: { fontFamily: classicTheme.serif, fontSize: 23, color: colors.text },
  listBio: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  chevron: { color: colors.primary, fontSize: 23, paddingHorizontal: spacing.xs },
  pressed: { backgroundColor: colors.sage },
  detail: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xl, gap: spacing.sm },
  intro: { fontFamily: classicTheme.serif, color: colors.text, fontSize: 19, lineHeight: 28 },
  portraitBlock: { alignItems: "center", alignSelf: "center", width: "100%", maxWidth: 320,
    gap: spacing.xs, paddingVertical: spacing.md },
  portraitFrame: { width: "100%", aspectRatio: 1 },
  portrait: { width: "100%", height: "100%", borderRadius: 8, backgroundColor: colors.paper },
  reference: { color: colors.accent, fontSize: 14, lineHeight: 20 },
  link: { color: colors.primary, textDecorationLine: "underline", fontSize: 16, lineHeight: 24 },
  term: { fontWeight: "600", color: colors.text },
  caption: { color: colors.text, fontSize: 15, lineHeight: 22 },
  sceneList: { marginTop: spacing.md, gap: spacing.sm },
  scene: { minHeight: 94, flexDirection: "row", alignItems: "flex-start", gap: 13,
    paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  sceneThumb: { width: 80, height: 80, borderRadius: 6, backgroundColor: colors.paper },
  sceneText: { flex: 1, gap: 3 },
  sceneTitle: { fontFamily: classicTheme.serif, color: colors.text, fontSize: 20 },
  section: { marginTop: spacing.md, gap: spacing.sm },
  disclosure: { flexDirection: "row", gap: spacing.sm, justifyContent: "space-between", alignItems: "center",
    minHeight: 48, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border, paddingVertical: spacing.sm },
  phase: { gap: spacing.xs, paddingVertical: spacing.sm },
  body: { color: colors.text, fontSize: 16, lineHeight: 24 },
  viewer: { gap: spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  fullPicture: { width: "100%", alignSelf: "center" },
}));
