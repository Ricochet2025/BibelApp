import { useCallback, useRef, useState } from "react";
import { AccessibilityInfo, AppState, Platform, type ViewStyle } from "react-native";
import { useFocusEffect, useNavigation } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme";

const controlBarHeight = 52;

export function readingTabStyle(bottomInset: number, hidden = false): ViewStyle {
  return { position: "absolute", bottom: 0, left: 0, right: 0, height: controlBarHeight + bottomInset,
    display: hidden ? "none" : "flex", borderTopColor: colors.border, backgroundColor: colors.background };
}

export function useReadingFocus() {
  const navigation = useNavigation();
  const { bottom } = useSafeAreaInsets();
  const [focusedReading, setFocusedReading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const active = useRef(false);
  const keepControlsVisible = useRef(true);

  const setFocus = useCallback((value: boolean) => {
    clearTimeout(timer.current);
    setFocusedReading(value);
    navigation.setOptions({ tabBarStyle: readingTabStyle(bottom, value) });
  }, [bottom, navigation]);

  const reveal = useCallback(() => {
    setFocus(false);
    if (active.current && !keepControlsVisible.current && AppState.currentState !== "background") {
      timer.current = setTimeout(() => setFocus(true), 6000);
    }
  }, [setFocus]);

  useFocusEffect(useCallback(() => {
    active.current = true;
    let mounted = true;
    const web = Platform.OS === "web";
    let reader = !web;
    let reducedMotion = true;
    let keyboard = false;
    function updatePreferences() {
      if (!mounted) return;
      keepControlsVisible.current = reader || reducedMotion || keyboard;
      reveal();
    }
    // React Native Web always reports a screen reader. Respect reduced motion there
    // and keep all controls reachable as soon as the keyboard is used.
    const readerListener = web ? undefined : AccessibilityInfo.addEventListener("screenReaderChanged", (enabled) => {
      reader = enabled; updatePreferences();
    });
    const motionListener = AccessibilityInfo.addEventListener("reduceMotionChanged", (enabled) => {
      reducedMotion = enabled; updatePreferences();
    });
    const keyboardInput = () => { keyboard = true; updatePreferences(); };
    if (web) document.addEventListener("keydown", keyboardInput);
    const stateListener = AppState.addEventListener("change", (state) => {
      if (state === "active") reveal();
      else clearTimeout(timer.current);
    });
    updatePreferences();
    Promise.all([web ? Promise.resolve(false) : AccessibilityInfo.isScreenReaderEnabled(), AccessibilityInfo.isReduceMotionEnabled()])
      .then(([screenReader, motion]) => { reader = screenReader; reducedMotion = motion; updatePreferences(); })
      .catch(() => undefined);
    return () => {
      mounted = false;
      active.current = false;
      clearTimeout(timer.current);
      readerListener?.remove();
      motionListener.remove();
      if (web) document.removeEventListener("keydown", keyboardInput);
      stateListener.remove();
      setFocus(false);
    };
  }, [reveal, setFocus]));

  return { focusedReading, reveal, tabHeight: controlBarHeight + bottom };
}
