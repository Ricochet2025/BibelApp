import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { ClassicArtwork } from "../../components/ClassicArtwork";
import { classicPassages } from "../../data/classicArtwork";
import { ClassicStep, useFinishOnboarding } from "../../components/onboarding/ClassicStep";
import { classicTheme, createThemedStyles } from "../../theme";

export default function WelcomeScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { finish, saving, error } = useFinishOnboarding();
  return (
    <ClassicStep step={1} title="Willkommen" detail="Lies die Bibel, finde eine Stelle oder stell eine Frage zum Text."
      nextLabel="Loslegen" onNext={() => router.push("/(onboarding)/name")}
      skipLabel="Direkt zur Bibel" onSkip={finish} busy={saving} error={error}>
      <View style={styles.picture}>
        <ClassicArtwork artwork={classicPassages[0]} />
        <View style={styles.caption}><Text style={styles.line}>Die Bibel</Text>
          <Text style={styles.edition}>Lutherbibel 1912</Text></View>
      </View>
    </ClassicStep>
  );
}

const useStyles = createThemedStyles(colors => StyleSheet.create({
  picture: { minHeight: 245, aspectRatio: 0.93, maxHeight: 465, borderRadius: 18,
    overflow: "hidden", justifyContent: "flex-end", backgroundColor: colors.imageBackground },
  caption: { paddingHorizontal: 20, paddingTop: 48, paddingBottom: 16,
    backgroundImage: "linear-gradient(to bottom, transparent, rgba(20,40,28,0.89))" },
  line: { color: colors.imageText, fontFamily: classicTheme.serif, fontSize: 32 },
  edition: { color: colors.imageText, marginTop: 3, fontSize: 13, fontWeight: "600" },
}));
