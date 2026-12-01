import { useState } from "react";
import { Image, StyleSheet, View, type ImageSourcePropType } from "react-native";
import catalog from "../../bildkatalog.json";
import { getBook } from "../data/bible";
import type { VerseRef } from "../types/bible";

const images: Record<string, ImageSourcePropType> = {
  img_000001: require("../../Themes/Classic/bilder/img_000001_v002.png"),
  img_000002: require("../../Themes/Classic/bilder/img_000002_v002.png"),
  img_000003: require("../../Themes/Classic/bilder/img_000003_v002.png"),
  img_000004: require("../../Themes/Classic/bilder/img_000004_v002.png"),
  img_000005: require("../../Themes/Classic/bilder/img_000005_v002.png"),
};

export const classicPassages = catalog.images.flatMap((image) => {
  const passage = catalog.passages.find((p) => image.passage_ids.includes(p.id));
  const book = passage && getBook(passage.book_id);
  if (!book || !passage || image.theme_id !== "classic" || image.status !== "ready" || !images[image.id]) return [];
  return [{
    ref: { bookId: book.id, ...passage.start },
    source: images[image.id],
    overlay: passage.texts.find((text) => text.translation_id === "luther1912")?.text,
    title: image.title,
    width: image.width,
    height: image.height,
    focus: image.display_hints.focus,
  }];
});

export function artworkFor(ref: VerseRef) {
  const bookId = getBook(ref.bookId)?.id;
  return classicPassages.find(({ ref: other }) =>
    other.bookId === bookId && other.chapter === ref.chapter && other.verse === ref.verse
  );
}

export function ClassicArtwork({ artwork }: { artwork: (typeof classicPassages)[number] }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const scale = Math.max(size.width / artwork.width, size.height / artwork.height);
  const width = artwork.width * scale;
  const height = artwork.height * scale;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
      onLayout={({ nativeEvent: { layout } }) => {
        if (size.width !== layout.width || size.height !== layout.height) {
          setSize({ width: layout.width, height: layout.height });
        }
      }}>
      {scale > 0 && <Image accessible={false} source={artwork.source} resizeMode="stretch" style={{
        position: "absolute", width, height,
        left: (size.width - width) * artwork.focus.x,
        top: (size.height - height) * artwork.focus.y,
      }} />}
    </View>
  );
}
