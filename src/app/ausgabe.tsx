import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, type ComponentRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { editionBooks, editions, isEdition, sectionText } from "../data/readingEditions";
import { ChapterIllustrations } from "../components/ChapterIllustrations";
import { ScriptureNames } from "../components/ScriptureNames";
import { sectionMentions, type FigureMention } from "../data/figureMentions";
import { saveReadingPosition, useProfile } from "../lib/storage";
import { classicTheme, createThemedStyles, readingFontSize, spacing } from "../theme";

function SectionBody({ text, mentions, size }: { text: string; mentions: readonly FigureMention[]; size: number }) {
  const styles = useStyles();
  const paragraphs = [];
  let start = 0;
  function paragraph(end: number) {
    return <Text selectable key={start} style={[styles.body, { fontSize: size, lineHeight: Math.round(size * 1.52) }]}>
      <ScriptureNames text={text.slice(start, end)} offset={start} mentions={mentions} />
    </Text>;
  }
  for (const separator of text.matchAll(/\n\s*\n/g)) {
    paragraphs.push(paragraph(separator.index));
    start = separator.index + separator[0].length;
  }
  paragraphs.push(paragraph(text.length));
  return <>{paragraphs}</>;
}

export default function EditionReader() {
  const styles = useStyles();
  const params=useLocalSearchParams<{edition?:string;book?:string;section?:string}>();
  const profile=useProfile();
  const list=useRef<ComponentRef<typeof ScrollView>>(null);
  const id=params.edition;
  const book=isEdition(id) ? editionBooks(id).find(b=>b.id===params.book) : undefined;
  const index=Number(params.section ?? 0);
  const text=isEdition(id) && id!=="luther" && book && Number.isInteger(index) ? sectionText(id,book.id,index) : null;
  useEffect(() => {
    if (text && book && isEdition(id) && id !== "luther") {
      void saveReadingPosition({ edition: id, bookId: book.id, section: index });
    }
  }, [text, book, id, index]);
  const size=readingFontSize(profile?.textSize);
  const chapter = /^Kapitel (\d+)$/.exec(book?.sections[index] ?? "");
  function close(){ if(router.canGoBack())router.back(); else router.replace("/bibliothek"); }
  function page(i:number){ router.setParams({section:i});list.current?.scrollTo({y:0,animated:false}); }
  return <SafeAreaView style={styles.page}>
    <View style={styles.actions}><Pressable accessibilityRole="button" onPress={close} style={styles.button}><Text style={styles.link}>‹ Bücher</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Schriftgröße ändern" onPress={()=>router.push("/schriftgroesse")} style={styles.button}><Text style={styles.link}>Aa</Text></Pressable></View>
    {text && book && isEdition(id) && id !== "luther" ? <ScrollView ref={list} contentContainerStyle={styles.content}>
      <Text style={styles.edition}>{editions[id].title} · {editions[id].language}</Text>
      <Text accessibilityRole="header" style={styles.heading}>{book.name} · {book.sections[index]}</Text>
      <ChapterIllustrations key={id + "/" + book.id + "/" + index} edition={id} bookId={book.id}
        bookName={book.name} chapter={chapter ? Number(chapter[1]) : undefined} />
      <SectionBody text={text} size={size} mentions={sectionMentions(id, book.id, index)} />
      <View style={styles.actions}>{index>0 && <Pressable accessibilityRole="button" style={styles.button} onPress={()=>page(index-1)}><Text style={styles.link}>‹ Zurückblättern</Text></Pressable>}
        {index+1<book.sections.length && <Pressable accessibilityRole="button" style={styles.button} onPress={()=>page(index+1)}><Text style={styles.link}>Weiterblättern ›</Text></Pressable>}</View>
    </ScrollView> : <Text style={styles.edition}>Dieser Abschnitt ist nicht verfügbar.</Text>}
  </SafeAreaView>;
}
const useStyles=createThemedStyles((colors) => StyleSheet.create({page:{flex:1,backgroundColor:colors.background},actions:{flexDirection:"row",justifyContent:"space-between",paddingHorizontal:spacing.md},
  button:{minHeight:44,paddingHorizontal:8,justifyContent:"center"},link:{color:colors.primary,fontWeight:"600",fontSize:16},content:{paddingHorizontal:spacing.lg,paddingBottom:spacing.xl},
  edition:{color:colors.accent,fontSize:14,marginVertical:spacing.md},heading:{fontSize:29,fontFamily:classicTheme.serif,color:colors.primary,marginBottom:spacing.md},
  body:{fontFamily:classicTheme.serif,color:colors.text,marginBottom:spacing.sm}}));
