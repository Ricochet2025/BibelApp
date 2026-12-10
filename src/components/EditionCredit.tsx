import { Linking, Text } from "react-native";
import { useColors } from "../theme";
import type { EditionId } from "../data/readingEditions";
export function EditionCredit({ edition }: { edition: EditionId }) {
  const colors = useColors();
  if (edition !== "schlachter1951" && edition !== "elberfelder1905") return null;
  const schlachter = edition === "schlachter1951";
  const link = (text: string, url: string) => (
    <Text
      accessibilityRole="link"
      style={{ textDecorationLine: "underline" }}
      onPress={() => void Linking.openURL(url)}
    >
      {text}
    </Text>
  );
  return (
    <Text style={{ color: colors.textMuted, fontSize: 12, lineHeight: 17, marginVertical: 6 }}>
      {schlachter
        ? "Franz Eugen Schlachter · Revision und © 1951 Genfer Bibelgesellschaft. "
        : "J. A. von Poseck, C. Brockhaus und J. N. Darby · gemeinfrei. "}
      {link(
        "Digitaltext: eBible.org",
        "https://ebible.org/" + (schlachter ? "deu1951" : "deuelo") + "/copyright.htm",
      )}
      {schlachter && (
        <>
          {" "}
          · {link("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/deed.de")}. Für den Leser
          formatiert, fehlender Verswortlaut gekennzeichnet.
        </>
      )}
    </Text>
  );
}
