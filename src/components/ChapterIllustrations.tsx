import { useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { bookBackground, chapterArtwork } from "../data/classicArtwork";
import type { EditionId } from "../data/readingEditions";
import { classicTheme, createThemedStyles, spacing } from "../theme";

type Props = { edition: EditionId; bookId: string; bookName: string; chapter?: number };

export function ChapterIllustrations({ edition, bookId, bookName, chapter }: Props) {
  const styles = useStyles();
  const [visible, setVisible] = useState(false);
  const { width, height } = useWindowDimensions();
  const passages = chapter === undefined ? [] : chapterArtwork(edition, bookId, chapter);
  const chapterBook = bookId === "psa" ? "Psalm" : bookName;
  const title = passages.length ? chapterBook + " " + chapter : bookName;
  const label = passages.length > 1 ? passages.length + " Bilder zu diesem Kapitel"
    : passages.length === 1 ? "Bild zum Kapitel ansehen" : "Bild zum Buch ansehen";
  const figures = passages.length
    ? [...passages].sort((a, b) => a.start - b.start).map((image) => ({
        image, range: image.start === image.end ? "Vers " + image.start : "Verse " + image.start + "–" + image.end,
      }))
    : [{ image: bookBackground(bookId), range: undefined }];
  const close = () => setVisible(false);
  return (
    <View>
      <Pressable accessibilityRole="button" testID="chapter-illustrations" style={styles.button} onPress={() => setVisible(true)}>
        <Text style={styles.link}>{label}</Text>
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
            {figures.map(({ image, range }) => {
              const displayWidth = Math.min(width - 2 * spacing.lg, height * 0.67 * image.width / image.height);
              return <View style={styles.figure} key={image.id} testID={"chapter-artwork-" + image.id}>
                <Image source={image.source} resizeMode="contain" accessible={false}
                  style={{ width: displayWidth, height: displayWidth * image.height / image.width }} />
                <Text style={styles.caption}>{image.title}</Text>
                {range && <Text style={styles.range}>{range}</Text>}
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
  link: { fontWeight: "600", fontSize: 16, color: colors.primary },
  gallery: { alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.xl },
  figure: { alignItems: "center", gap: spacing.xs },
  caption: { fontFamily: classicTheme.serif, color: colors.text, fontSize: 21, textAlign: "center" },
  range: { color: colors.textMuted, fontSize: 14 },
}));
