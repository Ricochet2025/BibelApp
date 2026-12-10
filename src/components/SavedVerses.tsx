import { useMemo, useState } from "react";
import { router } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLibrary } from "../context/LibraryContext";
import { formatReference, passageText } from "../data/bible";
import { passageMentions } from "../data/figureMentions";
import { ScriptureNames } from "./ScriptureNames";
import { useProfile } from "../lib/storage";
import { classicTheme, createThemedStyles, readingFontSize, spacing } from "../theme";
import type { Bookmark } from "../types/bible";

type Kind = "bookmarks" | "favorites";
const sections: { value: Kind; label: string }[] = [
  { value: "bookmarks", label: "Merkliste" }, { value: "favorites", label: "Favoriten" },
];

export function SavedVerses({ kind: initialKind }: { kind: Kind }) {
  const styles = useStyles();
  const [kind, setKind] = useState(initialKind);
  const fontSize = readingFontSize(useProfile()?.textSize);
  const library = useLibrary();
  const entries = library[kind];
  const sorted = useMemo(() => [...entries].reverse(), [entries]);
  const favorite = kind === "favorites";
  return <SafeAreaView edges={["top", "left", "right"]} style={styles.page}>
    <Text accessibilityRole="header" style={styles.heading}>Sammlung</Text>
    <Pressable accessibilityRole="link" onPress={()=>router.push("/mein-weg")} style={[styles.item,{marginHorizontal:16}]}>
      <Text style={styles.message}>Mein Weg ›</Text><Text style={styles.body}>Journal, Abzeichen und Lernen</Text>
    </Pressable>
    <View style={styles.switcher} accessibilityRole="tablist">
      {sections.map((section) => <Pressable key={section.value} accessibilityRole="tab"
        accessibilityLabel={section.label} aria-selected={kind === section.value}
        onPress={() => setKind(section.value)} style={[styles.segment, kind === section.value && styles.active]}>
        <Text style={[styles.segmentLabel, kind === section.value && styles.activeLabel]}>{section.label}</Text>
      </Pressable>)}
    </View>
    <FlatList<Bookmark> key={kind} data={sorted} contentContainerStyle={styles.list}
      keyExtractor={(item) => [item.bookId, item.chapter, item.verse, item.endVerse ?? item.verse].join("/")}
      ListEmptyComponent={<View style={styles.empty}>
        <Text style={styles.message}>{favorite ? "Deine Lieblingsverse" : "Deine Lesezeichen"}</Text>
        <Text style={styles.body}>{favorite ? "Wähle im Kapitel einen Vers und tippe auf das Herz." : "Wähle im Kapitel einen Vers und tippe auf das Lesezeichen."}</Text>
      </View>}
      renderItem={({ item }) => {
        const text = passageText(item);
        const mentions = text ? passageMentions(item) : [];
        // Only put visible names in the accessibility tree of a shortened quote.
        // The reference still opens the entire saved passage.
        let end = text?.length ?? 0;
        if (text && end > 155) {
          const boundary = text.lastIndexOf(" ", 155);
          if (boundary > 0) end = mentions.find(([a, b]) => a < boundary && boundary < b)?.[0] ?? boundary;
        }
        const openVerse = !text ? undefined : () =>
          router.push({ pathname: "/reader", params: { bookId: item.bookId, chapter: item.chapter, verse: item.verse,
            ...(item.endVerse && { endVerse: item.endVerse }) } });
        return <View style={styles.item}>
          <Text accessibilityRole="link" onPress={openVerse} style={styles.ref}>{formatReference(item)} ›</Text>
          <Text onPress={openVerse} style={[styles.body, { fontFamily: classicTheme.serif, fontSize, lineHeight: Math.ceil(fontSize * 1.45) }]}>
            {text ? <><ScriptureNames text={text.slice(0, end).trimEnd()} mentions={mentions} />{end < text.length && " …"}</>
              : "Diese Stelle ist in der aktuellen Ausgabe nicht verfügbar."}
          </Text>
        </View>;
      }} />
  </SafeAreaView>;
}
const useStyles = createThemedStyles((colors) => StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  heading: { color: colors.primary, fontFamily: classicTheme.serif, fontSize: 34, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  switcher: { flexDirection: "row", marginHorizontal: spacing.md, marginVertical: spacing.sm,
    padding: 3, borderRadius: 12, backgroundColor: colors.sage },
  segment: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 44, padding: 6, borderRadius: 9 },
  active: { backgroundColor: colors.primary },
  segmentLabel: { fontSize: 15, fontWeight: "600", color: colors.primary },
  activeLabel: { color: colors.light },
  list: { padding: spacing.md, gap: spacing.sm }, item: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, gap: spacing.xs },
  ref: { color: colors.primary, fontSize: 15, fontWeight: "700" }, body: { color: colors.text, fontSize: 16, lineHeight: 24 },
  empty: { padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.paper, borderRadius: 16 },
  message: { fontFamily: classicTheme.serif, fontSize: 23, color: colors.primary },
}));
