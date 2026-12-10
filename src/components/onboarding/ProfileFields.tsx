import { editionIds, editions, preferredEdition } from "../../data/editionNames";
import { useMemo, useState } from "react";
import { choiceOptions } from "../../data/onboardingOptions";
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { calendarOptions, type CalendarPreference } from "../../data/calendarOptions";
import { goalOptions, scriptureBooks, scriptureGroups, sizeOptions, sourceOptions, traditionOptions, type ProfileOption } from "../../data/profileOptions";
import { usesUnencryptedLan } from "../../lib/api";
import { PassageNames } from "../ScriptureNames";
import { classicTheme, createThemedStyles, readingFontSize, spacing, useClassicScheme, useColors, type ReadingSize } from "../../theme";
import { Choice } from "./ClassicStep";

type MultiProps = { values: string[]; onChange: (values: string[]) => void };
type SingleProps<T> = { value: T; onChange: (value: T) => void };

function toggle(values: string[], id: string) {
  return values.includes(id) ? values.filter((value) => value !== id) : [...values, id];
}

export function MultiChoices({ options, values, onChange }: MultiProps & { options: ProfileOption[] }) {
  return options.map(({ value, label }) => <Choice key={value} label={label} multiple
    selected={values.includes(value)} onPress={() => onChange(toggle(values, value))} />);
}

export function EditionChoices({value, onChange}: SingleProps<string>) {
  return editionIds.map(id => <Choice key={id} label={editions[id].title} detail={editions[id].language}
    selected={preferredEdition(value) === id} onPress={() => onChange(id)} />);
}

const personalGoals = choiceOptions.goals.filter((entry) => !goalOptions.some(({ value }) => value === entry.value));
export const allGoalOptions = [...goalOptions, ...personalGoals];

export function GoalChoices(props: MultiProps) {
  const styles = useStyles();
  return <>
    <MultiChoices {...props} options={goalOptions} />
    <Text style={styles.groupTitle}>Weitere persönliche Ziele</Text>
    <Text style={styles.note}>Diese Ziele werden auf diesem Gerät gespeichert.</Text>
    <MultiChoices {...props} options={personalGoals} />
  </>;
}

export function FaithExperienceChoice({ value, onChange }: SingleProps<string>) {
  return choiceOptions.faithExperience.map((option) => <Choice key={option.value}
    label={option.label} detail={option.description} selected={value === option.value}
    onPress={() => onChange(value === option.value ? "" : option.value)} />);
}

export function TraditionChoices(props: MultiProps) {
  return <MultiChoices {...props} options={traditionOptions} />;
}

export function CalendarChoices({ value, onChange }: SingleProps<CalendarPreference>) {
  return calendarOptions.map((option) => <Choice key={option.value} label={option.label} detail={option.detail}
    selected={value === option.value} onPress={() => onChange(option.value)} />);
}

export function SourceChoices({ value, onChange }: SingleProps<string>) {
  return sourceOptions.map((option) => <Choice key={option} label={option} selected={value === option}
    onPress={() => onChange(value === option ? "" : option)} />);
}

export function TextSizeChoices({ value, onChange }: SingleProps<ReadingSize>) {
  const styles = useStyles();
  return <>
    <View style={styles.sample}>
      <Text style={[styles.sampleText, { fontSize: readingFontSize(value) }]}>
        <PassageNames reference={{ bookId: "psa", chapter: 23, verse: 1 }} />
      </Text>
      <Text style={styles.citation}>Psalm 23,1 · Lutherbibel 1912</Text>
    </View>
    {sizeOptions.map((item) => <Choice key={item.value} label={item.label}
      selected={value === item.value} onPress={() => onChange(item.value)} />)}
  </>;
}

export function SyncChoice({ value, onChange }: SingleProps<boolean>) {
  const detail = "Überträgt Anrede, Herkunftsangabe, Ziele, Schriftinteressen, Textgröße, Kalenderwahl, Bibelausgabe und Gestaltung. Du kannst die Freigabe im Profil widerrufen."
    + (usesUnencryptedLan() ? " Im lokalen Test-WLAN erfolgt die Übertragung unverschlüsselt." : "");
  return <Choice multiple label="Mein Profil auf dem App-Server speichern" detail={detail}
    selected={value} onPress={() => onChange(!value)} />;
}

export function TraditionSyncChoice({ value, onChange }: SingleProps<boolean>) {
  return <Choice multiple label="Auch meine Glaubenstraditionen auf dem App-Server speichern"
    selected={value} onPress={() => onChange(!value)} />;
}

function searchable(value: string) {
  return value.toLocaleLowerCase("de").replace(/ä/g, "ae").replace(/ö/g, "oe")
    .replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[.\s]+/g, "");
}

export function ScriptureChoices({ values, onChange }: MultiProps) {
  const styles = useStyles();
  const colors = useColors();
  const scheme = useClassicScheme();
  const [choosing, setChoosing] = useState(false);
  const [filter, setFilter] = useState("");
  const matches = useMemo(() => {
    const term = searchable(filter);
    return scriptureBooks.filter(({ label, aliases, value }) =>
      searchable(label + " " + aliases + " " + value.substring(5)).includes(term));
  }, [filter]);
  const selected = scriptureBooks.filter(({ value }) => values.includes(value));
  function close() { setChoosing(false); setFilter(""); }
  return <>
    <MultiChoices options={scriptureGroups} values={values} onChange={onChange} />
    <Pressable accessibilityRole="button" onPress={() => setChoosing(true)} style={styles.choose}>
      <Text style={styles.chooseLabel}>Einzelne Bücher und Schriften auswählen</Text>
      <Text accessible={false} style={styles.arrow}>›</Text>
    </Pressable>
    {selected.length > 0 && <Text style={styles.chosen}>{selected.map(({ label }) => label).join(" · ")}</Text>}
    <Modal visible={choosing} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={styles.sheet}>
        <View style={styles.sheetHeader}>
          <Text accessibilityRole="header" style={styles.sheetTitle}>Bücher und Schriften</Text>
          <Pressable accessibilityRole="button" onPress={close} style={styles.done}>
            <Text style={styles.chooseLabel}>Fertig</Text>
          </Pressable>
        </View>
        <TextInput value={filter} onChangeText={setFilter} style={styles.search}
          placeholder="Buch oder Schrift suchen" accessibilityLabel="Buch oder Schrift suchen"
          placeholderTextColor={colors.textMuted} selectionColor={colors.primary} keyboardAppearance={scheme}
          autoCorrect={false} clearButtonMode="while-editing" />
        <FlatList data={matches} extraData={values} keyExtractor={(item) => item.value}
          contentContainerStyle={styles.results} keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Text style={styles.chosen}>Keine passende Schrift gefunden.</Text>}
          renderItem={({ item }) => <Choice multiple label={item.label} detail={item.edition}
            selected={values.includes(item.value)} onPress={() => onChange(toggle(values, item.value))} />} />
      </SafeAreaView>
    </Modal>
  </>;
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  groupTitle: { fontFamily: classicTheme.serif, color: colors.text, fontSize: 21, marginTop: spacing.md },
  note: { color: colors.textMuted, fontSize: 14, lineHeight: 20, marginVertical: spacing.sm },
  sample: { padding: 18, backgroundColor: colors.sage, borderRadius: 12, marginBottom: 18 },
  sampleText: { color: colors.primaryDark, fontFamily: classicTheme.serif },
  citation: { color: colors.textMuted, marginTop: 10 },
  choose: { minHeight: 50, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12,
    paddingHorizontal: 14, paddingVertical: 10, borderColor: colors.primary, borderWidth: 1, borderRadius: 10 },
  chooseLabel: { flexShrink: 1, color: colors.primary, fontSize: 16, fontWeight: "600" },
  arrow: { fontSize: 24, color: colors.primary },
  chosen: { color: colors.textMuted, lineHeight: 21, fontSize: 14, marginTop: spacing.sm },
  sheet: { flex: 1, backgroundColor: colors.background },
  sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: spacing.md, paddingTop: spacing.sm, gap: spacing.sm },
  sheetTitle: { flexShrink: 1, fontSize: 25, fontFamily: classicTheme.serif, color: colors.text },
  done: { minHeight: 44, justifyContent: "center", alignItems: "center", paddingHorizontal: spacing.sm },
  search: { marginHorizontal: spacing.md, marginVertical: spacing.sm, borderColor: colors.border,
    borderWidth: 1, borderRadius: 10, fontSize: 16, paddingHorizontal: 12, paddingVertical: 10,
    color: colors.text, backgroundColor: colors.surface },
  results: { padding: spacing.md, paddingTop: 4 },
}));
