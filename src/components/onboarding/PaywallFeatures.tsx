import { useRef, useState, type ComponentRef } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { classicTheme, createThemedStyles, useClassicScheme } from "../../theme";

const features = [
  { title: "Tagesverse", detail: "Eine Lesung für heute mit Bild und Fundstelle.", light: require("../../../assets/onboarding/feature-today.jpg"), dark: require("../../../assets/onboarding/feature-today-dark.jpg") },
  { title: "Bibelstudium", detail: "Lies im Zusammenhang und speichere Lieblingsstellen.", light: require("../../../assets/onboarding/feature-reader.jpg"), dark: require("../../../assets/onboarding/feature-reader-dark.jpg") },
  { title: "Interaktiver Chat", detail: "Stelle deine Bibelfrage per Text oder Sprache. Zusätzliche Lichtpunkte gibt es separat im Profil.", light: require("../../../assets/onboarding/feature-chat.jpg"), dark: require("../../../assets/onboarding/feature-chat-dark.jpg") },
  { title: "Dein Journal", detail: "Halte deine Gedanken und Gebete unter „Mein Weg“ fest.", light: require("../../../assets/onboarding/feature-journal.jpg"), dark: require("../../../assets/onboarding/feature-journal-dark.jpg") },
];

export function PaywallFeatures() {
  const styles = useStyles();
  const scheme = useClassicScheme();
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const slider = useRef<ComponentRef<typeof ScrollView>>(null);
  return <View style={styles.section}>
    <ScrollView horizontal pagingEnabled ref={slider} showsHorizontalScrollIndicator={false}
      onLayout={e => { const w = Math.round(e.nativeEvent.layout.width); if (w !== width) { setWidth(w); slider.current?.scrollTo({ x: index * w, animated: false }); } }}
      onMomentumScrollEnd={e => { if (width) setIndex(Math.min(features.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.x / width)))); }}>
      {width > 0 && features.map(feature => <View key={feature.title} style={[styles.card, { width }]}>
        <View style={[styles.art, { height: width * 258 / 472 }]}>
          <Image accessible={false} source={feature[scheme]} resizeMode="contain" style={{ width, height: width * 258 / 472 }} />
        </View>
        <View style={styles.copy}><Text style={styles.title}>{feature.title}</Text><Text style={styles.detail}>{feature.detail}</Text></View>
      </View>)}
    </ScrollView>
    <View style={styles.controls}>
      {features.map((feature, i) => <Pressable key={feature.title} accessibilityRole="button"
        accessibilityLabel={feature.title} accessibilityState={{ selected: index === i }} style={styles.touch}
        onPress={() => { setIndex(i); slider.current?.scrollTo({ x: i * width, animated: false }); }}>
        <View style={[styles.dot, index === i && styles.active]} />
      </Pressable>)}
    </View>
  </View>;
}
const useStyles = createThemedStyles(c => StyleSheet.create({
  section: { backgroundColor: c.surface, marginVertical: 10, borderWidth: 1, borderColor: c.border, borderRadius: 14, overflow: "hidden" },
  card: { alignItems: "stretch" }, art: { overflow: "hidden", backgroundColor: c.imageBackground },
  copy: { padding: 13, gap: 5 }, title: { color: c.primaryDark, fontSize: 21, fontFamily: classicTheme.serif },
  detail: { color: c.textMuted, fontSize: 15, lineHeight: 21 },
  controls: { flexDirection: "row", justifyContent: "center" }, touch: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: c.border }, active: { backgroundColor: c.primary, width: 16 },
}));
