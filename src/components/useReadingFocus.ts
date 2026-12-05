import { useCallback, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, AppState, Platform, type ViewStyle } from "react-native";
import { useFocusEffect, useNavigation } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors, type ClassicColors } from "../theme";

export function tabBarStyle(bottomInset: number, colors: ClassicColors) {
  // Use the outer part of the iPhone's gesture area while keeping the home indicator clear.
  const paddingBottom = Platform.OS === "ios" && bottomInset > 20 ? Math.max(20, bottomInset - 12) : bottomInset;
  return { height: 52 + paddingBottom, paddingBottom, borderTopColor: colors.border, backgroundColor: colors.background };
}

export const readingTabOverlay = { position: "absolute", bottom: 0, left: 0, right: 0 } satisfies ViewStyle;

export function useReadingFocus() {
  const navigation = useNavigation();
  const { bottom } = useSafeAreaInsets();
  const colors = useColors();
  const bar = useMemo(() => tabBarStyle(bottom, colors), [bottom, colors]);
  const [focusedReading, setFocusedReading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const active = useRef(false);
  const keepControlsVisible = useRef(true);

  const setFocus = useCallback((value: boolean) => {
    clearTimeout(timer.current);
    setFocusedReading(value);
    navigation.setOptions({ tabBarStyle: [bar, readingTabOverlay, { display: value ? "none" : "flex" }] });
  }, [bar, navigation]);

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

  return { focusedReading, reveal, tabHeight: bar.height };
}
