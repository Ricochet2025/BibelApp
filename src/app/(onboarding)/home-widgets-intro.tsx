import { useState } from "react";
import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { useOnboarding } from "../../context/OnboardingContext";
import { formatReference, passageText } from "../../data/bible";
import { todayArtwork } from "../../data/classicArtwork";
import { todayPlan } from "../../data/todayCalendar";
import { classicTheme, createThemedStyles } from "../../theme";

const formats = ["Klein", "Mittel", "Sperrbildschirm"] as const;

export default function HomeWidgetIntro() {
  const { data } = useOnboarding();
  const styles = useStyles();
  const [size, setSize] = useState<(typeof formats)[number]>("Mittel");
  const { reading } = todayPlan(new Date(), data.calendar);
  const passage = { bookId: reading.bookId, chapter: reading.chapter, verse: reading.firstVerse, endVerse: reading.lastVerse };
  const art = todayArtwork(reading.id, passage, "luther", passage.endVerse);
  const imageSize = size === "Klein" ? 48 : size === "Mittel" ? 85 : 38;
  const image = <Image accessible={false} source={art.source} style={{ width: imageSize, height: imageSize, borderRadius: 8 }} />;
  const reference = <Text style={styles.reference}>{formatReference(passage)}</Text>;
  const words = <Text style={styles.words} numberOfLines={size === "Sperrbildschirm" ? 2 : 4}>{passageText(passage)}</Text>;
  return <ClassicStep step={19} title="Ein Vers für deinen Bildschirm" detail="Die heutige Lesung als iPhone-Widget. Tippe auf das Widget, um die Stelle in der Bibel-App zu öffnen."
    onNext={() => router.push("/(onboarding)/notification-setup")}>
    <View style={styles.tabs}>
      {formats.map(format => <Pressable key={format} accessibilityRole="button" accessibilityState={{ selected: size === format }}
        onPress={() => setSize(format)} style={[styles.tab, size === format && styles.selected]}><Text style={styles.reference}>{format}</Text></Pressable>)}
    </View>
    <View style={[styles.card, size === "Klein" && styles.small]} accessible accessibilityLabel={`Widget-Vorschau, ${formatReference(passage)}`}>
      {size === "Klein" ? <><View style={styles.row}>{image}<View style={styles.copy}>{reference}</View></View>{words}</>
        : <View style={styles.row}>{image}<View style={styles.copy}>{reference}{words}</View></View>}
    </View>
    <Text style={styles.instructions}>{size === "Sperrbildschirm"
      ? "Halte den iPhone-Sperrbildschirm gedrückt. Wähle „Anpassen“, tippe auf den Widget-Bereich und suche nach „Vers des Tages“ in der Bibel-App."
      : "Halte eine freie Stelle auf dem iPhone-Home-Bildschirm gedrückt. Wähle „Widget hinzufügen“, suche nach der Bibel-App und wähle die Größe."}</Text>
  </ClassicStep>;
}

const useStyles = createThemedStyles(c => StyleSheet.create({
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 16 },
  tab: { paddingHorizontal: 10, minHeight: 44, justifyContent: "center", borderRadius: 8, borderWidth: 1, borderColor: c.border },
  selected: { backgroundColor: c.sage, borderColor: c.primary },
  card: { alignSelf: "center", width: "100%", maxWidth: 340, backgroundColor: c.surface, padding: 14, gap: 7, borderRadius: 17, borderWidth: 1, borderColor: c.border },
  small: { maxWidth: 176 }, row: { flexDirection: "row", alignItems: "center", gap: 10 },
  copy: { flex: 1, gap: 3 }, reference: { color: c.primary, fontWeight: "600", fontSize: 13 },
  words: { color: c.text, fontSize: 15, lineHeight: 19, fontFamily: classicTheme.serif },
  instructions: { color: c.textMuted, fontSize: 15, lineHeight: 22, marginTop: 16 },
}));
