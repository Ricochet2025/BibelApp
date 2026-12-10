import { requireOptionalNativeModule } from "expo";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Image, Platform, StyleSheet, View } from "react-native";
import { useClassicScheme } from "../theme";

export type VoiceEvent = { reading?: boolean; state?: "listening" | "speaking"; level?: number; utterance?: string; partial?: string; error?: string };
type Bridge = {
  start(): Promise<boolean>; stop(): Promise<void>; pause(): Promise<void>;
  keepRecording(audio: string): Promise<string>; clearRecordings(): Promise<void>;
  play(recording: string): Promise<void>;
  readAloud(text: string, recording: string | null): Promise<void>; listen(): Promise<void>;
  addListener(event: "voice", callback: (event: VoiceEvent) => void): { remove(): void };
};
export const voiceBridge = Platform.OS === "ios" ? requireOptionalNativeModule<Bridge>("VoiceConversation") : null;
// The four palettes tint the same approved Lichtsaum artwork.
export const toneColors = { warm: [222, 198, 150], calm: [168, 194, 178], bright: [233, 201, 168], reflective: [195, 185, 201] } as const;
export type Tone = keyof typeof toneColors;

const crest = { light: require("../../assets/voice/cross-light.png"), dark: require("../../assets/voice/cross-dark.png") };
const soft = require("../../assets/voice/glow-soft.png");
const full = require("../../assets/voice/glow-full.png");
const corners = [[-8,-74],[8,-74],[8,-31],[48,-31],[48,-15],[8,-15],[8,76],[-8,76],[-8,-15],[-48,-15],[-48,-31],[-8,-31]];
// Follow the same rounded inner corners as the artwork while preparing a reply.
const contour = corners.flatMap(([x,y], i) => {
  const [ax,ay] = corners[(i+corners.length-1)%corners.length], [bx,by] = corners[(i+1)%corners.length];
  const dx=x-ax, dy=y-ay, ex=bx-x, ey=by-y;
  if (dx*ey-dy*ex >= 0) return [[x,y]];
  return Array.from({ length: 9 }, (_, j) => {
    const t=j/8, u=1-t, radius=7.5;
    return [x-radius*u*u*dx/Math.hypot(dx,dy)+radius*t*t*ex/Math.hypot(ex,ey),
      y-radius*u*u*dy/Math.hypot(dx,dy)+radius*t*t*ey/Math.hypot(ex,ey)];
  });
});
const edge = contour.map(([x,y],i) => {
  const [nextX,nextY] = contour[(i+1)%contour.length];
  return { x,y,dx:nextX-x,dy:nextY-y,length:Math.hypot(nextX-x,nextY-y) };
});
const perimeter = edge.reduce((total, segment) => total + segment.length, 0);
function markerAt(fraction: number) {
  let distance = fraction * perimeter;
  for (const segment of edge) {
    if (distance <= segment.length) return {
      left:127+segment.x+segment.dx*distance/segment.length, top:124+segment.y+segment.dy*distance/segment.length,
    };
    distance -= segment.length;
  }
  return {left:127+contour[0][0],top:124+contour[0][1]};
}

export function VoiceCross({ tone, speaking, thinking }: { tone: Tone; speaking: boolean; thinking: boolean }) {
  const scheme = useClassicScheme();
  const [reduced, setReduced] = useState(false);
  const meter = useRef({ value: 0, at: 0 });
  const envelope = useRef(0);
  const [frame,setFrame] = useState({ light:0, drift:0, progress:0 });
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const change = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => change.remove();
  }, []);
  useEffect(() => {
    meter.current = { value:0, at:0 };
    const sub = speaking ? voiceBridge?.addListener("voice", e => {
      if (typeof e.level === "number") meter.current = { value:e.level, at:performance.now() };
    }) : undefined;
    const start = performance.now();
    let previous = start;
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      const now = performance.now(), dt = Math.max(0,(now-previous)/1000);
      previous = now;
      const measured = speaking && now-meter.current.at < 180 ? meter.current.value : 0;
      const target = measured > .045 ? (reduced ? .38 : Math.min(1,(measured-.045)/.51)) : 0;
      const before = envelope.current;
      envelope.current = target ? before + (target-before)*(1-Math.exp(-dt/(target>before?.16:.45))) : Math.max(0,before-dt/.40);
      const light = .8 * envelope.current;
      const drift = reduced ? 0 : Math.sin((now-start)*2*Math.PI/14000)*Math.min(1,light/.22);
      const progress = reduced || !thinking ? 0 : ((now-start)%3800)/3800;
      setFrame({ light, drift, progress });
      if (speaking || (thinking && !reduced) || light>0) timer = setTimeout(update,33);
    }
    update();
    return () => { clearTimeout(timer); sub?.remove(); };
  }, [speaking, thinking, reduced]);
  const [r,g,b] = toneColors[tone];
  const tintColor = `rgb(${Math.round(r+3*frame.drift)},${g},${Math.round(b-4*frame.drift)})`;
  const fade = Math.min(1,frame.light/.22);
  return <View style={styles.art} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
    {frame.light>0 && <>
      <Image source={soft} style={[styles.layer,{tintColor,opacity:fade*(1-frame.light)}]} />
      <Image source={full} style={[styles.layer,{tintColor,opacity:fade*frame.light}]} />
    </>}
    <Image source={crest[scheme]} style={styles.layer} />
    {thinking && <View style={[styles.marker,markerAt(frame.progress),{backgroundColor:tintColor,shadowColor:tintColor}]} />}
  </View>;
}
const styles = StyleSheet.create({
  art:{width:260,height:254,alignSelf:"center"},
  layer:{position:"absolute",width:260,height:254,top:0,left:0},
  marker:{position:"absolute",width:6,height:6,borderRadius:3,shadowRadius:5,shadowOpacity:.95,shadowOffset:{width:0,height:0}},
});
