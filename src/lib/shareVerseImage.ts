import { shareAsync } from "expo-sharing";
import type { ComponentRef } from "react";
import { Platform, type View } from "react-native";
import { captureRef, releaseCapture } from "react-native-view-shot";

export async function captureVerseImage(view: ComponentRef<typeof View>): Promise<string> {
  return captureRef(view, { format: "png", result: Platform.OS === "web" ? "data-uri" : "tmpfile" });
}

export async function shareVerseImage(uri: string, citation: string) {
  if (Platform.OS === "web") {
    const blob = await (await fetch(uri)).blob();
    const filename = citation.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/-$/, "") + ".png";
    const file = new File([blob], filename, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        // Some browsers lose the share gesture while rendering the image.
      }
    }
    const link = document.createElement("a");
    link.href = uri;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }
  try {
    await shareAsync(uri.startsWith("file://") ? uri : "file://" + uri, {
      mimeType: "image/png", UTI: "public.png", dialogTitle: citation,
    });
  } finally {
    // On Android the recipient can still be reading the cache file after selection.
    if (Platform.OS === "ios") releaseCapture(uri);
  }
}
