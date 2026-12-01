import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { type CatalogBook, type EditionId, editionBooks, editions, missingGerman } from "../data/readingEditions";
import { getBook } from "../data/bible";
import { useProfile } from "../lib/storage";
import { classicTheme, colors, spacing } from "../theme";

const editionIds = Object.keys(editions) as EditionId[];
function fold(s: string) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ß/g,"ss"); }
function Choice({text, active, onPress}: {text:string;active?:boolean;onPress:()=>void}) {
  return <Pressable accessibilityRole={active === undefined ? "button" : "radio"} aria-checked={active} onPress={onPress}
    style={[styles.chip,active && styles.chosen]}><Text style={styles.buttonText}>{text}</Text></Pressable>;
}
function sendWish(book: string) {
  router.push({ pathname: "/feedback", params: { category: "book", book, language: "Deutsch" } });
}
export default function Catalog() {
  const { interessen } = useLocalSearchParams<{ interessen?: string }>();
  const [chosenEdition, setEdition] = useState<EditionId | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CatalogBook | null>(null);
  const [wishes, setWishes] = useState(false);
  const profile = useProfile();
  const interests = profile?.scriptureInterests ?? [];
  const preferredBooks = interests.filter((i) => i.startsWith("book:")).map((i) => i.slice(5));
  const additional = preferredBooks.filter((id) => !getBook(id));
  const suggested = additional.length && !additional.some((id) => editionBooks("menge").some((b) => b.id === id))
    ? "septuaginta" : "menge";
  const edition = chosenEdition ?? (interessen === "1" ? suggested : "luther");
  const all = editionBooks(edition);
  const term = fold(query.trim());
  const matches = all.filter((b) => !term || fold(b.name).includes(term) || fold(b.id).includes(term) || getBook(query.trim())?.id === b.id);
  if (interessen === "1") matches.sort((a,b) => Number(interests.includes("book:"+b.id))-Number(interests.includes("book:"+a.id)));
  function close() {
    if(selected) setSelected(null);
    else if(router.canGoBack()) router.back();
    else router.replace("/(tabs)");
  }
  function openSection(index:number) {
    if (!selected) return;
    if(edition === "luther") router.push({ pathname:"/reader",params:{bookId:selected.id,chapter:index+1,verse:1} });
    else router.push({pathname:"/ausgabe",params:{edition,book:selected.id,section:index}});
  }
  return <SafeAreaView style={styles.page}>
    <View style={styles.bar}><Pressable accessibilityRole="button" onPress={close} style={styles.back}><Text style={styles.buttonText}>‹ Zurück</Text></Pressable></View>
    <Text accessibilityRole="header" style={styles.title}>{selected ? selected.name : "Alle Bücher"}</Text>
    {selected ? <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.subtitle}>{editions[edition].title} · {editions[edition].language}</Text>
      <View style={styles.grid}>{selected.sections.map((s,index)=><Choice key={index} text={s} onPress={()=>openSection(index)} />)}</View>
    </ScrollView> : <FlatList key={wishes ? "wishes" : edition} keyboardShouldPersistTaps="handled" style={styles.list}
      contentContainerStyle={styles.content} data={wishes ? [] : matches} keyExtractor={b=>b.id}
      ListHeaderComponent={<View>
        <View style={styles.grid}>{editionIds.map(id=><Choice key={id} active={!wishes && edition===id}
          text={editions[id].title+" · "+editions[id].language} onPress={()=>{setEdition(id);setWishes(false);}}/>)}
          <Choice text="Buchwünsche" active={wishes} onPress={()=>setWishes(true)} /></View>
        {wishes ? <View><Text style={styles.subtitle}>Für diese Schriften fehlt eine eigene deutsche Lesefassung im Katalog.</Text>
          {missingGerman.map(b=><Pressable accessibilityRole="button" key={b} style={styles.row} onPress={()=>sendWish(b)}>
            <Text style={styles.item}>{b}</Text><Text style={styles.note}>Auf Deutsch wünschen ›</Text></Pressable>)}
          <Choice text="Weitere Schrift oder Ausgabe wünschen" onPress={()=>sendWish("")}/></View> : null}
      </View>}
      ListEmptyComponent={wishes ? undefined : <Text style={styles.subtitle}>Kein Buch gefunden.</Text>}
      renderItem={({item})=><Pressable accessibilityRole="button" onPress={()=>setSelected(item)} style={styles.row}>
        <Text style={styles.item}>{item.name}</Text><Text style={styles.note}>{interests.includes("book:"+item.id) ? "Deine Auswahl · " : ""}{item.sections.length} {edition==="luther"?"Kapitel":"Abschnitte"} ›</Text>
      </Pressable>}/>
    }
    {!selected && !wishes && <View style={styles.searchBar}>
      <TextInput value={query} onChangeText={setQuery} accessibilityLabel="Buch suchen" placeholder={"Buch suchen · "+all.length+" Bücher"}
        placeholderTextColor={colors.textMuted} autoCorrect={false} clearButtonMode="while-editing" style={styles.input}/>
    </View>}
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  page:{flex:1,backgroundColor:colors.background}, bar:{paddingHorizontal:spacing.md}, back:{minHeight:44,justifyContent:"center",alignSelf:"flex-start",paddingHorizontal:spacing.sm},
  title:{fontFamily:classicTheme.serif,fontSize:32,color:colors.primary,paddingHorizontal:spacing.lg,marginBottom:spacing.sm},
  content:{paddingHorizontal:spacing.lg,paddingBottom:spacing.lg}, list:{flex:1}, grid:{flexDirection:"row",flexWrap:"wrap",gap:6,marginBottom:spacing.md},
  chip:{minHeight:44,justifyContent:"center",borderRadius:10,paddingHorizontal:12,paddingVertical:6,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border},
  chosen:{backgroundColor:colors.sage,borderColor:colors.primary},buttonText:{color:colors.primary,fontWeight:"600",fontSize:15},
  subtitle:{fontSize:16,lineHeight:22,color:colors.textMuted,marginVertical:spacing.md},row:{minHeight:52,justifyContent:"center",paddingVertical:8,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:colors.border},
  item:{fontFamily:classicTheme.serif,fontSize:20,color:colors.text}, note:{color:colors.textMuted,fontSize:13,marginTop:3},
  searchBar:{paddingHorizontal:spacing.md,paddingVertical:spacing.sm},input:{borderWidth:1,borderColor:colors.border,borderRadius:10,padding:12,backgroundColor:colors.surface,color:colors.text,fontSize:16},
});
