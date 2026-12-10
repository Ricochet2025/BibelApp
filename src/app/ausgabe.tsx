import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ReadingStream } from "../components/ReadingStream";
import { editionBooks, isEdition, sectionText } from "../data/readingEditions";
import { classicTheme, createThemedStyles, spacing } from "../theme";

export default function EditionReader() {
  const { edition, book, section, offset } = useLocalSearchParams<{
    edition?: string;
    book?: string;
    section?: string;
    offset?: string;
  }>();
  const styles = useStyles(),
    index = Number(section ?? 0);
  const entry = isEdition(edition) ? editionBooks(edition).find((b) => b.id === book) : undefined;
  const requested = Number(offset);
  const source =
    offset && entry && isEdition(edition) && edition !== "luther"
      ? sectionText(edition, entry.id, index)
      : undefined;
  const startOffset =
    source &&
    Number.isInteger(requested) &&
    requested >= 2 &&
    requested < source.length &&
    source.slice(requested - 2, requested) === "\n\n"
      ? requested
      : 0;
  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/bibliothek"))}
        >
          <Text style={styles.link}>‹ Bücher</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Schriftgröße ändern"
          style={styles.button}
          onPress={() => router.push("/schriftgroesse")}
        >
          <Text style={styles.link}>Aa</Text>
        </Pressable>
      </View>
      {entry &&
      Number.isInteger(index) &&
      entry.sections[index] &&
      isEdition(edition) &&
      edition !== "luther" ? (
        <ReadingStream
          startOffset={startOffset}
          key={[edition, book, index, startOffset].join("/")}
          edition={edition}
          book={entry}
          index={index}
        />
      ) : (
        <Text style={styles.edition}>Dieser Abschnitt ist nicht verfügbar.</Text>
      )}
    </SafeAreaView>
  );
}
const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.background },
    actions: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: spacing.md },
    button: { minHeight: 44, paddingHorizontal: 8, justifyContent: "center" },
    link: { color: colors.primary, fontWeight: "600", fontSize: 16 },
    content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
    edition: { color: colors.accent, fontSize: 14, marginVertical: spacing.md },
    heading: {
      fontSize: 29,
      fontFamily: classicTheme.serif,
      color: colors.primary,
      marginBottom: spacing.md,
    },
    body: { fontFamily: classicTheme.serif, color: colors.text, marginBottom: spacing.sm },
  }),
);
