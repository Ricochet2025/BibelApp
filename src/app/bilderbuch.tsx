import { useMemo, useState } from "react";
import { router } from "expo-router";
import { FlatList, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { bilder, type VorschauBild, type VorschauGruppe } from "../data/kinderVorschau";
import { classicTheme, createThemedStyles, useColors } from "../theme";

const groups: VorschauGruppe[] = ["Figuren", "Bücher", "Heute", "Korrekturentwürfe"];

export default function Bilderbuch() {
  const styles = useStyles();
  const colors = useColors();
  const { height } = useWindowDimensions();
  const [group, setGroup] = useState<VorschauGruppe>("Figuren");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<VorschauBild | null>(null);
  const items = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("de");
    return bilder.filter(([title, category, detail]) =>
      category === group && (title + " " + detail).toLocaleLowerCase("de").includes(term));
  }, [group, query]);
  return <SafeAreaView style={styles.page}>
    <Pressable accessibilityRole="button" onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/profil")} style={styles.button}>
      <Text style={styles.link}>‹ Profil</Text>
    </Pressable>
    <Text accessibilityRole="header" style={styles.title}>Kinderbilder</Text>
    <View style={styles.tabs}>{groups.map(value =>
      <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: group === value }}
        onPress={() => { setGroup(value); setQuery(""); }}
        style={[styles.tab, value === group && styles.active]}>
        <Text style={styles.link}>{value}</Text>
      </Pressable>)}</View>
    <TextInput value={query} onChangeText={setQuery} accessibilityLabel="Bild suchen" placeholder="Titel oder Bibelstelle suchen"
      placeholderTextColor={colors.textMuted} style={styles.search} clearButtonMode="while-editing" />
    <FlatList key={group} data={items} numColumns={2} keyboardShouldPersistTaps="handled"
      keyExtractor={([title, category, detail]) => category + title + detail}
      ListEmptyComponent={<Text style={styles.text}>Kein passendes Bild gefunden.</Text>}
      renderItem={({item}) => <Pressable accessibilityRole="button" onPress={() => setSelected(item)} style={styles.card}>
        <Image source={item[3]} resizeMode="contain" style={styles.thumb} />
        <Text style={styles.caption}>{item[0]}</Text>
        <Text style={styles.sub} numberOfLines={1}>{item[2].includes("\n") ? "Stilleitfaden" : item[2]}</Text>
      </Pressable>} />
    <Modal visible={!!selected} animationType="slide" onRequestClose={() => setSelected(null)}>
      <SafeAreaView style={styles.page}>
        <Pressable accessibilityRole="button" style={styles.button} onPress={() => setSelected(null)}><Text style={styles.link}>‹ Zur Galerie</Text></Pressable>
        {selected && <ScrollView>
          <Text style={styles.title}>{selected[0]}</Text>
          <Image source={selected[3]} resizeMode="contain" style={{width: "100%", height: height * (selected[2].includes("\n") ? 0.32 : 0.66)}} />
          <Text selectable style={styles.text}>{selected[2]}</Text>
        </ScrollView>}
      </SafeAreaView>
    </Modal>
  </SafeAreaView>;
}

const useStyles = createThemedStyles(c => StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 16, backgroundColor: c.background },
  title: { fontFamily: classicTheme.serif, fontSize: 32, color: c.text, marginVertical: 8 },
  button: { minHeight: 44, alignSelf: "flex-start", justifyContent: "center" },
  link: { fontSize: 16, color: c.primary, fontWeight: "600" },
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  tab: { justifyContent: "center", minHeight: 44, paddingHorizontal: 10, borderRadius: 8 },
  active: { backgroundColor: c.sage },
  search: { fontSize: 16, color: c.text, backgroundColor: c.surface, padding: 10, borderRadius: 8, marginVertical: 10 },
  card: { width: "50%", padding: 5, marginBottom: 10 },
  thumb: { width: "100%", aspectRatio: 1, backgroundColor: c.surface },
  caption: { fontSize: 16, color: c.text, fontWeight: "600", marginTop: 4 },
  sub: { fontSize: 13, color: c.textMuted }, text: { fontSize: 17, lineHeight: 24, color: c.text, marginVertical: 12 },
}));
