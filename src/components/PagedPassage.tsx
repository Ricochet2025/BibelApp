import { useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type TextStyle } from "react-native";
import { classicTheme } from "../theme";
import type { FigureMention } from "../data/figureMentions";
import { ScriptureNames } from "./ScriptureNames";

type Props = {
  text: string;
  start: number;
  size: number;
  color: string;
  illustrated: boolean;
  mentions?: readonly FigureMention[];
  onOpenFigure?: () => void;
  onTextPress?: (event: GestureResponderEvent) => void;
  onFit: (end: number, visibleHeight?: number) => void;
};

// Measure with the same Text as the displayed page. This also accounts for the
// platform's line wrapping, Dynamic Type and German words wider than one line.
function MeasurePage({ text, start, height, style, onFit }: {
  text: string; start: number; height: number; style: TextStyle;
  onFit: (end: number) => void;
}) {
  const [range, setRange] = useState({ low: start, high: text.length, test: text.length });
  function measured(textHeight: number) {
    const fits = textHeight <= height;
    const low = fits ? range.test : range.low;
    const high = fits ? range.high : range.test - 1;
    if (low >= high) {
      let end = Math.max(start + 1, low);
      if (end < text.length) {
        const lastSpace = text.lastIndexOf(" ", end);
        if (lastSpace > start) end = lastSpace + 1;
      }
      onFit(end);
    } else {
      setRange({ low, high, test: Math.ceil((low + high) / 2) });
    }
  }
  return <View style={styles.measure} pointerEvents="none" aria-hidden
    accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Text key={range.test} accessible={false} style={style}
      onLayout={({ nativeEvent }) => measured(nativeEvent.layout.height)}>
      {text.slice(start, range.test).trimEnd()}
    </Text>
  </View>;
}

export function PagedPassage({ text, start, size, color, illustrated, mentions, onOpenFigure, onTextPress, onFit }: Props) {
  const [{ width, height }, setFrame] = useState({ width: 0, height: 0 });
  const [pages, setPages] = useState<Record<string, number>>({});
  const { fontScale } = useWindowDimensions();
  const key = [width, height, size, fontScale, start].join("/");
  const end = pages[key];
  const fontSize = Math.min(size, Math.max(12, Math.floor(height / (1.3 * fontScale))));
  const type: TextStyle = { color, fontSize, fontFamily: classicTheme.serif, lineHeight: Math.ceil(fontSize * 1.25) };
  // Only render complete pages. Cached pages can be revisited immediately
  // after closing the controls or returning to the same layout.
  return <View pointerEvents="box-none" onLayout={({ nativeEvent: { layout } }) => {
    const w = Math.floor(layout.width);
    const h = Math.floor(layout.height);
    if (width !== w || height !== h) {
      onFit(start);
      setFrame({ width: w, height: h });
    }
  }} style={[styles.area, { justifyContent: illustrated ? "flex-end" : "center" }]}>
    {height > 0 && width > 0 && end === undefined &&
      <MeasurePage key={key} text={text} start={start} height={height} style={type}
        onFit={(value) => { setPages((old) => ({ ...old, [key]: value })); }} />}
    {end !== undefined && <Text testID="today-passage-page" key={key} style={type} onPress={onTextPress}
      onLayout={({ nativeEvent }) => onFit(end, nativeEvent.layout.height)}>
      {mentions?.length ? <ScriptureNames text={text.slice(start, end).trimEnd()} offset={start} mentions={mentions}
        color={color} onOpen={onOpenFigure} /> : text.slice(start, end).trimEnd()}
    </Text>}
  </View>;
}

const styles = StyleSheet.create({
  area: { flex: 1, minHeight: 0, overflow: "hidden" },
  measure: { position: "absolute", top: 0, left: 0, right: 0, opacity: 0 },
});
