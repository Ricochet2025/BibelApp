import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { CatalogBook, EditionId } from "../data/readingEditions";
import { getBookOverview } from "../lib/bookOverview";
import { createThemedStyles, spacing } from "../theme";

export function BookOverview({ edition, book }: { edition: EditionId; book: CatalogBook }) {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const summary = getBookOverview(edition, book.id);
  if (!summary) return null;

  return <View style={styles.container}>
    <Pressable onPress={() => setOpen(previous => !previous)} accessibilityRole="button"
      accessibilityState={{ expanded: open }} style={styles.button}>
      <Text style={styles.label}>Buch auf einen Blick</Text>
    </Pressable>
    {open && <View style={styles.body}>
      <Text selectable style={styles.text}>{summary.text}</Text>
      <Text selectable style={styles.reference}>Zum Nachlesen · {book.name} {summary.references.join(" · ")}</Text>
    </View>}
  </View>;
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  container: { marginBottom: spacing.md },
  button: { minHeight: 44, alignSelf: "flex-start", justifyContent: "center", borderColor: colors.border,
    borderWidth: 1, borderRadius: 10, paddingHorizontal: spacing.md, backgroundColor: colors.surface },
  label: { color: colors.primary, fontWeight: "600", fontSize: 16 },
  body: { paddingVertical: spacing.sm, gap: spacing.sm },
  reference: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  text: { color: colors.text, fontSize: 17, lineHeight: 25 },
}));
