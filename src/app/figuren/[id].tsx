import { Link, Stack, useLocalSearchParams } from "expo-router";
import { useState, type ReactNode } from "react";
import { Image, Modal, Pressable, ScrollView, Text, View, useWindowDimensions, type ImageSourcePropType } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FigureBack, useFigureStyles } from "../../components/FigureLayout";
import { getFigureById, type FigurePortrait } from "../../data/figurePortraits";
import { DossierExcerpt } from "../../components/FigureEvidence";
import { ScriptureNames } from "../../components/ScriptureNames";

type Picture = {
  source: ImageSourcePropType;
  title: string;
  reference: string;
  description: string;
};

function PictureViewer({ picture, onClose }: { picture: Picture; onClose: () => void }) {
  const styles = useFigureStyles();
  const { height } = useWindowDimensions();
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.page}>
        <View style={styles.column}>
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.action}>
            <Text style={styles.actionLabel}>Schließen</Text>
          </Pressable>
          <ScrollView contentContainerStyle={styles.viewer}>
            <Image source={picture.source} resizeMode="contain" accessible={false}
              style={[styles.fullPicture, { height: height * 0.62 }]} />
            <Text accessibilityRole="header" style={styles.sectionTitle}>{picture.title}</Text>
            <Text style={styles.reference}>{picture.reference}</Text>
            <Text selectable style={styles.body}>{picture.description}</Text>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function Disclosure({ title, children, initiallyOpen = false }: { title: string; children: ReactNode; initiallyOpen?: boolean }) {
  const styles = useFigureStyles();
  const [open, setOpen] = useState(initiallyOpen);
  return <View style={styles.section}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
      onPress={() => setOpen(!open)} style={styles.disclosure}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text aria-hidden style={styles.actionLabel}>{open ? "−" : "+"}</Text>
    </Pressable>
    {open && children}
  </View>;
}

function PersonLink({ id }: { id: string }) {
  const styles = useFigureStyles();
  const other = getFigureById(id);
  if (!other) return null;
  return <Link href={{ pathname: "/figuren/[id]", params: { id } }} push style={styles.link}>
    {other.name}
  </Link>;
}

export default function FigureDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const styles = useFigureStyles();
  const figure = getFigureById(id);
  if (!figure) {
    return <SafeAreaView style={styles.page}><View style={styles.column}>
      <FigureBack fallback="/figuren" label="Zurück" />
      <Text style={styles.empty}>Dieses Dossier wurde nicht gefunden.</Text>
    </View></SafeAreaView>;
  }
  return <FigureDetail key={id} figure={figure} />;
}

function FigureDetail({ figure }: { figure: FigurePortrait }) {
  const styles = useFigureStyles();
  const [picture, setPicture] = useState<Picture | null>(null);
  const portrait = figure.portrait;
  return (
    <SafeAreaView style={styles.page}>
      <Stack.Screen options={{ title: figure.name }} />
      <View style={styles.column}>
        <FigureBack fallback="/figuren" label="Zurück" />
        <ScrollView contentContainerStyle={styles.detail}>
          <Text accessibilityRole="header" style={styles.title}>{figure.name}</Text>
          <Text style={styles.reference}>{[figure.role ?? figure.type, figure.refs[0]].join(" · ")}</Text>
          {figure.aliases.length > 0 && <Text style={styles.reference}>Auch bekannt als {figure.aliases.join(", ")}</Text>}
          <Text selectable style={styles.intro}><ScriptureNames text={figure.description} mentions={figure.descriptionLinks ?? []} /></Text>
          {figure.identityNote && <Text selectable style={styles.body}>{figure.identityNote}</Text>}
          {figure.additionalNotes?.map((note) => <Text key={note} selectable style={styles.body}>{note}</Text>)}
          {portrait && (
            <View style={styles.portraitBlock}>
              <View style={styles.portraitFrame}>
                <Image source={portrait.source} accessible accessibilityRole="image" accessibilityLabel={"Illustration von " + figure.name}
                  resizeMode="contain" style={styles.portrait} />
              </View>
              <Text style={styles.reference}>Porträt · {portrait.ref}</Text>
              <Text style={styles.caption}>{portrait.phase}</Text>
            </View>
          )}
          {figure.phases.length > 0 && <Disclosure title="In der Bibel" initiallyOpen={!portrait && figure.phases.length === 1}>
            {figure.phases.map((phase, index) => (
              <View key={index} style={styles.phase}>
                <Text accessibilityRole="header" style={styles.sceneTitle}>{phase.label}</Text>
                <Text style={styles.reference}>{phase.ref}</Text>
                <Text selectable style={styles.body}><ScriptureNames text={phase.text} mentions={phase.textLinks ?? []} /></Text>
              </View>
            ))}
          </Disclosure>}
          {figure.scenes.length > 0 && (
            <View style={styles.sceneList}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Bilder und Szenen</Text>
              {figure.scenes.map((scene) => (
                <Pressable key={scene.key} accessibilityRole="button" accessibilityLabel={scene.title + ", " + scene.reference + ", Bild vergrößern"}
                  accessibilityHint={scene.description} onPress={() => setPicture(scene)} style={({ pressed }) => [styles.scene, pressed && styles.pressed]}>
                  <Image source={scene.thumbnail} accessible={false} resizeMode="cover" style={styles.sceneThumb} />
                  <View style={styles.sceneText}>
                    <Text style={styles.sceneTitle}>{scene.title}</Text>
                    <Text style={styles.reference}>{scene.reference}</Text>
                    {scene.description ? <Text style={styles.caption}>{scene.description}</Text> : null}
                  </View>
                </Pressable>
              ))}
            </View>
          )}
          {(figure.family.length > 0 || figure.incoming.length > 0) && (
            <Disclosure title="Familie und Beziehungen" initiallyOpen={!portrait && figure.family.length <= 6}>
              {figure.family.map((relation, index) => (
                <View key={index} style={styles.phase}>
                  <Text style={styles.body}>{relation.kind} · <PersonLink id={relation.target} /></Text>
                  {(relation.ref || relation.uncertain) && <Text style={styles.reference}>
                    {[relation.ref, relation.uncertain && "Zuordnung unsicher"].filter(Boolean).join(" · ")}
                  </Text>}
                  {relation.note ? <Text style={styles.caption}>{relation.note}</Text> : null}
                </View>
              ))}
              {figure.incoming.length > 0 && <Text style={styles.term}>Weitere Familienbezüge</Text>}
              {figure.incoming.map((id) => <PersonLink key={id} id={id} />)}
            </Disclosure>
          )}
          {figure.refExcerpt && <View style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Aus dem Bibeltext</Text>
            <DossierExcerpt excerpt={figure.refExcerpt} />
          </View>}
          <Disclosure title="Bibelstellen und Quellen">
            <Text selectable style={styles.body}>{figure.refs.join(" · ")}</Text>
            {figure.parallelRefs?.length ? <Text style={styles.caption}>Parallelüberlieferung · {figure.parallelRefs.join(" · ")}</Text> : null}
            {figure.id.startsWith("tipnr-") && <Text style={styles.caption}>Personenregister von STEPBible und Tyndale House, Cambridge · redaktionell bearbeitet · CC BY 4.0</Text>}
          </Disclosure>
        </ScrollView>
      </View>
      {picture && <PictureViewer picture={picture} onClose={() => setPicture(null)} />}
    </SafeAreaView>
  );
}
