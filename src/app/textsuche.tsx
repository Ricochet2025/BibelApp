import { useDeferredValue, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { searchSections } from "../lib/editionSearch";
import { editions,preferredEdition,isEdition } from "../data/editionNames";
import { router,useLocalSearchParams } from "expo-router";
import { formatReference, searchBible } from "../data/bible";
import { ScriptureNames } from "../components/ScriptureNames";
import { verseMentions } from "../data/figureMentions";
import { useProfile } from "../lib/storage";
import { classicTheme, createThemedStyles, readingFontSize, spacing, useColors, useClassicScheme } from "../theme";

export default function SearchScreen() {
  const styles = useStyles();
  const colors = useColors();
  const scheme = useClassicScheme();
  const [query, setQuery] = useState("");
  const profile=useProfile();
  const {edition:requested}=useLocalSearchParams<{edition?:string}>();
  const edition=isEdition(requested)?requested:preferredEdition(profile?.translation);
  const fontSize = readingFontSize(profile?.textSize);
  const term = useDeferredValue(query.trim());
  const results = useMemo(() => edition==="luther"?searchBible(term):[], [term,edition]);
  const sections=useMemo(()=>edition==="luther"?[]:searchSections(edition,term),[edition,term]);

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/search")}
          style={{ minHeight: 44, alignSelf: "flex-start", justifyContent: "center" }}><Text style={styles.resultRef}>‹ Zurück</Text></Pressable>
        <Text accessibilityRole="header" style={styles.title}>Bibel durchsuchen</Text><Text style={styles.resultRef}>{editions[edition].title}</Text>
        <TextInput
          keyboardAppearance={scheme}
          style={styles.input}
          accessibilityLabel="Suchwort oder Bibelstelle"
          placeholder="Suchwort oder Bibelstelle"
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
      {edition!=="luther"?<FlatList data={sections} keyExtractor={(item,i)=>item.bookId+"/"+item.section+"/"+i}
        keyboardShouldPersistTaps="handled" contentContainerStyle={styles.resultList}
        ListHeaderComponent={<Text style={styles.hint}>{!term?"Suchwort oder Bibelstelle eingeben.":sections.length===300?"Erste 300 Treffer":sections.length+" Treffer"}</Text>}
        renderItem={({item})=><Pressable accessibilityRole="link" style={styles.resultItem}
          onPress={()=>router.push({pathname:"/ausgabe",params:{edition,book:item.bookId,section:item.section,offset:item.offset}})}>
          <Text style={styles.resultRef}>{item.label}</Text><Text numberOfLines={4} style={styles.resultText}>{item.text}</Text></Pressable>}/>
      :<FlatList
        key={term}
        data={results}
        keyExtractor={(item) => `${item.bookId}-${item.chapter}-${item.verse}`}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.resultList}
        ListHeaderComponent={results.length > 0 ? (
          <Text style={styles.hint}>{results.length.toLocaleString("de-DE")} Treffer</Text>
        ) : undefined}
        ListEmptyComponent={
          <Text style={styles.hint}>
            {term ? `Keine Treffer für „${term}“.` : "Suche in der Lutherbibel 1912, zum Beispiel nach „Hirte“ oder „Psalm 23,1“."}
          </Text>
        }
        renderItem={({ item }) => {
          const openVerse = () => router.push({ pathname: "/reader", params: {
              bookId: item.bookId, chapter: item.chapter, verse: item.verse,
          } });
          return <View style={styles.resultItem}>
            <Text accessibilityRole="link" accessibilityHint="Öffnet den Vers im Kapitel" onPress={openVerse}
              style={styles.resultRef}>{formatReference(item)}</Text>
            <Text onPress={openVerse} style={[styles.resultText, { fontSize, lineHeight: Math.ceil(fontSize * 1.45) }]}>
              <ScriptureNames text={item.text} mentions={verseMentions(item)} />
            </Text>
          </View>;
        }}
      />}
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { fontSize: 32, fontFamily: classicTheme.serif, color: colors.text, marginBottom: spacing.md },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 17,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  resultList: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  resultItem: { paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  resultRef: { fontSize: 15, fontWeight: "600", color: colors.primary, marginBottom: spacing.xs },
  resultText: { fontFamily: classicTheme.serif, color: colors.text },
  hint: { fontSize: 15, color: colors.textMuted, lineHeight: 22, marginTop: spacing.md },
}));
