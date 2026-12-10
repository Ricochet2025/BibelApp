import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from "expo-audio";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { ClassicStep } from "../../components/onboarding/ClassicStep";
import { useOnboarding } from "../../context/OnboardingContext";
import { classicTheme, createThemedStyles, useClassicScheme } from "../../theme";

const recording = require("../../../assets/voice/onboarding-johannes-14-27.wav");
const cross = { light: require("../../../assets/voice/cross-light.png"), dark: require("../../../assets/voice/cross-dark.png") };

export default function BibleChatDemo() {
  const styles = useStyles();
  const scheme = useClassicScheme();
  const { data, updateChoices } = useOnboarding();
  const player = useAudioPlayer(recording, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(false);

  useFocusEffect(useCallback(() => () => { player.pause(); }, [player]));
  useEffect(() => {
    if (status.didJustFinish && !data.demoListened) updateChoices({ demoListened: true });
  }, [status.didJustFinish, data.demoListened, updateChoices]);

  async function play() {
    setError(false);
    setStarted(true);
    try {
      if (Platform.OS === "ios") await setAudioModeAsync({ playsInSilentMode: true });
      if (status.error) player.replace(recording);
      else if (status.didJustFinish || data.demoListened) await player.seekTo(0);
      player.play();
    } catch { setError(true); }
  }

  return <ClassicStep step={21} title="Interaktiver Chat" detail="Hör dir eine kurze Beispielantwort an."
    nextDisabled={!data.demoListened} onNext={() => router.push("/(onboarding)/paywall-intro")}>
    <View style={styles.question}><Text style={styles.questionText}>Wie finde ich inneren Frieden?</Text></View>
    <View style={styles.answer}>
      <Image source={cross[scheme]} accessible={false} style={styles.cross} resizeMode="contain" />
      <Text style={styles.intro}>Jesus sagt im Johannesevangelium</Text>
      <Text style={styles.quote}>„Den Frieden lasse ich euch, meinen Frieden gebe ich euch.“</Text>
      <Text style={styles.reference}>Johannes 14,27 · Lutherbibel 1912</Text>
      <Pressable onPress={() => status.playing ? player.pause() : void play()} accessibilityRole="button"
        style={({ pressed }) => [styles.play, pressed && { opacity: 0.75 }]}>
        <Text style={styles.playText}>{status.playing ? "Ⅱ   Pausieren" : data.demoListened ? "▶   Noch einmal anhören" :
          started && status.currentTime > 0 ? "▶   Weiter anhören" : "▶   Antwort anhören"}</Text>
      </Pressable>
      {(error || !!status.error) && <Text accessibilityRole="alert" style={styles.error}>Die Aufnahme konnte nicht abgespielt werden. Tippe erneut auf „Anhören“.</Text>}
    </View>
  </ClassicStep>;
}

const useStyles = createThemedStyles(c => StyleSheet.create({
  question: { alignSelf: "flex-end", borderRadius: 16, borderBottomRightRadius: 4, padding: 14, backgroundColor: c.sage, marginBottom: 16 },
  questionText: { color: c.text, fontSize: 17 },
  answer: { padding: 20, backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.border },
  cross: { height: 74, width: 76, alignSelf: "center", marginBottom: 8 },
  intro: { color: c.textMuted, fontSize: 15, marginBottom: 8 },
  quote: { fontFamily: classicTheme.serif, color: c.primaryDark, fontSize: 25, lineHeight: 33 },
  reference: { color: c.accent, fontSize: 14, marginTop: 9 },
  play: { marginTop: 18, backgroundColor: c.sage, alignSelf: "flex-start", minHeight: 46, justifyContent: "center", paddingHorizontal: 15, borderRadius: 24 },
  playText: { color: c.primaryDark, fontWeight: "600", fontSize: 15 },
  error: { marginTop: 12, color: c.danger },
}));
