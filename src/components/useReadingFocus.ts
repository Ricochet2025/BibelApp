import { useCallback, useRef, useState } from "react";
import { AccessibilityInfo, AppState, Platform } from "react-native";
import { useFocusEffect, useNavigation } from "expo-router";
import { colors } from "../theme";

export function useReadingFocus() {
  const navigation = useNavigation();
  const [focusedReading, setFocusedReading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const active = useRef(false);
  const screenReader = useRef(true);

  const setFocus = useCallback((value: boolean) => {
    clearTimeout(timer.current);
    setFocusedReading(value);
    navigation.setOptions({ tabBarStyle: value ? { display: "none" } : {
      borderTopColor: colors.border, backgroundColor: colors.background,
    } });
  }, [navigation]);

  const reveal = useCallback(() => {
    setFocus(false);
    if (active.current && !screenReader.current && AppState.currentState !== "background") {
      timer.current = setTimeout(() => setFocus(true), 6000);
    }
  }, [setFocus]);

  useFocusEffect(useCallback(() => {
    active.current = true;
    let mounted = true;
    function updateReader(enabled: boolean) {
      if (!mounted) return;
      screenReader.current = enabled;
      reveal();
    }
    // React Native Web always reports a screen reader. Respect reduced motion there
    // and keep all controls reachable as soon as the keyboard is used.
    const web = Platform.OS === "web";
    const readerListener = AccessibilityInfo.addEventListener(web ? "reduceMotionChanged" : "screenReaderChanged", updateReader);
    const keyboardInput = () => updateReader(true);
    if (web) document.addEventListener("keydown", keyboardInput);
    const stateListener = AppState.addEventListener("change", (state) => {
      if (state === "active") reveal();
      else clearTimeout(timer.current);
    });
    reveal();
    const preferences = web ? AccessibilityInfo.isReduceMotionEnabled() : AccessibilityInfo.isScreenReaderEnabled();
    preferences.then(updateReader).catch(() => undefined);
    return () => {
      mounted = false;
      active.current = false;
      clearTimeout(timer.current);
      readerListener.remove();
      if (web) document.removeEventListener("keydown", keyboardInput);
      stateListener.remove();
      setFocus(false);
    };
  }, [reveal, setFocus]));

  return { focusedReading, reveal };
}
