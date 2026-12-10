import { useState, type ReactNode } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { chapterGallery } from "../data/classicArtwork";
import type { EditionId } from "../data/readingEditions";
import { classicTheme, createThemedStyles, spacing } from "../theme";

type Props = { edition: EditionId; bookId: string; bookName: string; chapter?: number; children: ReactNode };

export function ChapterIllustrations({ edition, bookId, bookName, chapter, children }: Props) {
  const styles = useStyles();
  const [visible, setVisible] = useState(false);
  const { width, height } = useWindowDimensions();
  const ownFigures = chapterGallery(edition, bookId, chapter);
  const borrowChapterArt = (edition === "schlachter1951" || edition === "elberfelder1905") && !ownFigures.some(figure => figure.passage);
  const figures = borrowChapterArt ? chapterGallery("luther", bookId, chapter) : ownFigures;
  const hasPassages = figures.some(figure => figure.passage);
  const chapterBook = bookId === "psa" ? "Psalm" : bookName;
  const title = hasPassages ? chapterBook + " " + chapter : bookName;
  const close = () => setVisible(false);
  return (
    <View>
      <Pressable accessibilityRole="button" testID="chapter-illustrations" style={styles.pictureButton} onPress={() => setVisible(true)}>
        <Text style={styles.pictureLabel}>Bild &amp; Ausgabe</Text>
      </Pressable>
      {visible && <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
        <SafeAreaView style={styles.sheet}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.heading}>{title}</Text>
            <Pressable accessibilityRole="button" style={styles.button} onPress={close}>
              <Text style={styles.link}>Schließen</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.gallery}>
            <View style={styles.details}>{children}</View>
            {figures.map(({ image, isBook, passage }) => {
              const displayWidth = Math.min(width - 2 * spacing.lg, height * 0.67 * image.width / image.height);
              const range = passage && (borrowChapterArt ? "Kapitelbild" : passage.start === passage.end ? "Vers " + passage.start : "Verse " + passage.start + "–" + passage.end);
              return <View style={styles.figure} key={image.id} testID={"chapter-artwork-" + image.id}>
                <Image source={image.source} resizeMode="contain" accessible={false}
                  style={{ width: displayWidth, height: displayWidth * image.height / image.width }} />
                <Text style={styles.caption}>{image.title}</Text>
                <Text style={styles.range}>{[range, isBook && "Buchbild"].filter(Boolean).join(" · ")}</Text>
              </View>;
            })}
          </ScrollView>
        </SafeAreaView>
      </Modal>}
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.lg, gap: spacing.sm },
  heading: { flexShrink: 1, fontFamily: classicTheme.serif, color: colors.primary, fontSize: 24 },
  button: { minHeight: 44, alignSelf: "flex-start", justifyContent: "center", paddingHorizontal: spacing.sm },
  pictureButton: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, justifyContent: "center", backgroundColor: "rgba(17,30,22,0.72)" },
  pictureLabel: { color: colors.imageText, fontWeight: "600", fontSize: 14 },
  details: { alignSelf: "stretch" },
  link: { fontWeight: "600", fontSize: 16, color: colors.primary },
  gallery: { alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xl },
  figure: { alignItems: "center", gap: spacing.xs },
  caption: { fontFamily: classicTheme.serif, color: colors.text, fontSize: 21, textAlign: "center" },
  range: { color: colors.textMuted, fontSize: 14 },
}));
