import React from "react";
import { View, Text, Pressable, StyleSheet, Share } from "react-native";
import { createThemedStyles, spacing } from "../theme";
import { Verse } from "../types/bible";
import { getBook, getVerse } from "../data/bible";
import { verseMentions } from "../data/figureMentions";
import { ScriptureNames } from "./ScriptureNames";

type Props = {
  bookName: string;
  chapter: number;
  verse: Verse;
  isBookmarked: boolean;
  isFavorite: boolean;
  onToggleBookmark: () => void;
  onToggleFavorite: () => void;
};

export default function VerseRow({
  bookName,
  chapter,
  verse,
  isBookmarked,
  isFavorite,
  onToggleBookmark,
  onToggleFavorite,
}: Props) {
  const styles = useStyles();
  const book = getBook(bookName);
  const reference = book && { bookId: book.id, chapter, verse: verse.verse };
  function onShare() {
    Share.share({
      message: `"${verse.text}"\n— ${bookName} ${chapter},${verse.verse}\n\nGeteilt aus der Psalio App`,
    });
  }

  return (
    <View style={styles.row}>
      <Text style={styles.verseText}>
        <Text style={styles.verseNumber}>{verse.verse} </Text>
        {reference && getVerse(reference)?.text === verse.text
          ? <ScriptureNames text={verse.text} mentions={verseMentions(reference)} /> : verse.text}
      </Text>
      <View style={styles.actions}>
        <Pressable onPress={onToggleFavorite} hitSlop={8}>
          <Text style={[styles.icon, isFavorite && styles.iconActive]}>
            {isFavorite ? "♥" : "♡"}
          </Text>
        </Pressable>
        <Pressable onPress={onToggleBookmark} hitSlop={8}>
          <Text style={[styles.icon, isBookmarked && styles.iconActive]}>
            {isBookmarked ? "🔖" : "📑"}
          </Text>
        </Pressable>
        <Pressable onPress={onShare} hitSlop={8}>
          <Text style={styles.icon}>⤴</Text>
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  verseText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    marginRight: spacing.sm,
  },
  verseNumber: {
    fontSize: 12,
    color: colors.accent,
    fontWeight: "700",
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  icon: {
    fontSize: 16,
    color: colors.textMuted,
    marginLeft: spacing.sm,
  },
  iconActive: {
    color: colors.primary,
  },
}));
