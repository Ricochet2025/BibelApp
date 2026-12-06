import { Link, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Image, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FigureBack, useFigureStyles } from "../../components/FigureLayout";
import { getFigureDirectory } from "../../data/figurePortraits";
import biblicalBookNames from "../../data/bookNames.json";
import { foldSearchText } from "../../lib/catalogSearch";
import { useClassicScheme, useColors } from "../../theme";

function searchKey(value: string) {
  return foldSearchText(value).replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const bookNames = new Map<string, string>();
for (const [id, [name, aliases]] of Object.entries(biblicalBookNames)) {
  for (const alias of [id, name, ...aliases.split(" ").filter(Boolean)]) bookNames.set(searchKey(alias), id);
}

function versePart(verse: string, suffix: string, end: boolean) {
  // A verse with no letter includes all its subdivisions (e.g. Hiob 42,17a–e).
  return Number(verse) * 32 + (suffix ? suffix.toLowerCase().charCodeAt(0) - 96 : end ? 31 : 0);
}

function referenceRange(value: string) {
  const match = /^(.+?)\s+(\d+)(?:\s*[:,]\s*(\d+)([a-z]?)(?:\s*[–-]\s*(\d+)([a-z]?))?)?$/iu.exec(value.trim());
  if (!match) return undefined;
  const name = searchKey(match[1]);
  return { book: bookNames.get(name) ?? name, chapter: Number(match[2]),
    first: match[3] ? versePart(match[3], match[4], false) : 0,
    last: match[3] ? versePart(match[5] ?? match[3], match[6] ?? match[4], true) : Infinity };
}

function buildIndex() {
  const directory = [...getFigureDirectory().values()].sort((a, b) => a.name.localeCompare(b.name, "de"));
  return directory.map((figure) => {
    const names = [figure.name, ...figure.aliases].map(searchKey);
    const scenes = figure.scenes.flatMap((scene) => [scene.title, scene.reference]);
    const references = [...new Set([...figure.refs, ...figure.phases.map((phase) => phase.ref),
      ...figure.scenes.map((scene) => scene.reference)].flatMap((ref) => ref.split(/\s*;\s*/)))];
    const context = searchKey([...names, figure.description, figure.role ?? figure.type, ...references,
      ...figure.phases.map((phase) => phase.label), ...scenes].join(" "));
    return { figure, names, context, references: references.map((label) => ({ label, range: referenceRange(label) })) };
  });
}

function search(index: ReturnType<typeof buildIndex>, query: string) {
  const term = searchKey(query);
  const passage = referenceRange(query);
  const words = term.split(" ");
  const results: { figure: (typeof index)[number]["figure"]; ref: string; rank: number }[] = [];
  for (const { figure, names, context, references } of index) {
    let ref = figure.refs[0];
    let rank = 0;
    if (passage) {
      const match = references.find(({ range }) => range && range.book === passage.book && range.chapter === passage.chapter
        && range.first <= passage.last && passage.first <= range.last);
      if (!match) continue;
      ref = match.label;
    } else if (term) {
      if (!words.every((word) => context.includes(word))) continue;
      if (names.includes(term)) rank = 0;
      else if (names.some((name) => name.startsWith(term))) rank = 1;
      else if (words.every((word) => names.some((name) => name.includes(word)))) rank = 2;
      else rank = 3;
    }
    results.push({ figure, ref, rank });
  }
  return results.sort((a, b) => a.rank - b.rank);
}

export default function FigureDirectoryScreen() {
  const styles = useFigureStyles();
  const colors = useColors();
  const scheme = useClassicScheme();
  const [query, setQuery] = useState("");
  const index = useMemo(() => buildIndex(), []);
  const matches = useMemo(() => search(index, query), [index, query]);

  return (
    <SafeAreaView style={styles.page}>
      <Stack.Screen options={{ title: "Figuren" }} />
      <View style={styles.column}>
        <FigureBack fallback="/(tabs)/search" label="Bibel" />
        <View style={styles.controls}>
          <Text accessibilityRole="header" style={styles.title}>Figuren</Text>
          <TextInput
            accessibilityLabel="Figuren suchen"
            placeholder="Name, Rolle oder Bibelstelle"
            value={query}
            onChangeText={setQuery}
            placeholderTextColor={colors.textMuted}
            keyboardAppearance={scheme}
            clearButtonMode="while-editing"
            returnKeyType="search"
            autoCorrect={false}
            style={styles.input}
          />
        </View>
        <FlatList
          key={searchKey(query)}
          data={matches}
          keyExtractor={({ figure }) => figure.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListHeaderComponent={matches.length > 0
            ? <Text accessibilityLiveRegion="polite" style={styles.count}>{matches.length.toLocaleString("de-DE")} {matches.length === 1 ? "Dossier" : "Dossiers"}</Text>
            : undefined}
          ListEmptyComponent={<Text accessibilityLiveRegion="polite" style={styles.empty}>Keine Figur für „{query.trim()}“ gefunden.</Text>}
          renderItem={({ item: { figure, ref } }) => {
            const thumb = figure.portrait?.thumbnail ?? figure.scenes[0]?.thumbnail;
            return (
              <Link href={{ pathname: "/figuren/[id]", params: { id: figure.id } }} asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={[figure.name, figure.role ?? figure.type, ref].join(", ")}
                  accessibilityHint="Öffnet das Dossier"
                  style={({ pressed }) => [styles.personRow, pressed && styles.pressed]}
                >
                  {thumb && <Image accessible={false} source={thumb} resizeMode="cover" style={styles.avatar} />}
                  <View style={styles.personText}>
                    <Text style={styles.name}>{figure.name}</Text>
                    <Text style={styles.reference}>{[figure.role ?? figure.type, ref].join(" · ")}</Text>
                    <Text numberOfLines={2} style={styles.listBio}>{figure.description}</Text>
                  </View>
                  <Text aria-hidden style={styles.chevron}>›</Text>
                </Pressable>
              </Link>
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}
