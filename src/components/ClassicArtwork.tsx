import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import type { Artwork } from "../data/classicArtwork";
import { useColors } from "../theme";

export function ClassicArtwork({ artwork, testID }: { artwork: Artwork; testID?: string }) {
  const { imageVeil } = useColors();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const scale = Math.max(size.width / artwork.width, size.height / artwork.height);
  const width = artwork.width * scale;
  const height = artwork.height * scale;
  return (
    <View testID={testID} pointerEvents="none" aria-hidden style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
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
      <View style={[StyleSheet.absoluteFill, { backgroundColor: imageVeil }]} />
    </View>
  );
}
