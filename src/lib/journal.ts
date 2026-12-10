import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";

export type JournalKind = "reading" | "chat" | "note" | "lesson" | "quiz" | "devotion";
export type JournalEntry = { id: string; day: string; kind: JournalKind; title: string; text?: string };
export const journalGroups = {
  reading: "Gelesene Stellen",
  chat: "Chatnutzung",
  learning: "Lernaktivitäten",
};
export type JournalGroup = keyof typeof journalGroups;
type State = { entries: JournalEntry[]; paused: JournalGroup[]; awards: Record<string, string> };
const key = "mein-weg-journal-v1";
const listeners = new Set<() => void>();
let state: State = { entries: [], paused: [], awards: {} };
let loaded: Promise<void> | undefined;
let queue = Promise.resolve();

export function localDay(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
function publish(next: State) {
  state = next;
  listeners.forEach((f) => f());
}
function load() {
  return (loaded ??= AsyncStorage.getItem(key)
    .then((raw) => {
      if (!raw) return;
      const value = JSON.parse(raw);
      if (Array.isArray(value)) publish({ entries: value, paused: [], awards: {} });
      else if (value && Array.isArray(value.entries)) publish(value);
    })
    .catch((e) => {
      loaded = undefined;
      throw e;
    }));
}
function change(edit: (current: State) => State) {
  const work = queue.then(async () => {
    await load();
    const next = edit(state);
    if (next === state) return;
    await AsyncStorage.setItem(key, JSON.stringify(next));
    publish(next);
  });
  queue = work.catch(() => undefined);
  return work;
}
export function addEntry(kind: JournalKind, identity: string, title: string, text?: string) {
  const day = localDay(),
    id = [day, kind, identity].join("/");
  const group = kind === "note" ? null : kind === "reading" || kind === "chat" ? kind : "learning";
  return change((current) => {
    if ((group && current.paused.includes(group)) || current.entries.some((e) => e.id === id)) return current;
    const entries = [...current.entries, { id, day, kind, title, text }];
    const awards = { ...current.awards };
    awards[kind] ??= day;
    if (!awards.week) {
      const active = new Set(entries.map((e) => e.day));
      const end = new Date(day + "T12:00:00");
      let consecutive = 0;
      while (consecutive < 7 && active.has(localDay(end))) {
        consecutive++;
        end.setDate(end.getDate() - 1);
      }
      if (consecutive === 7) awards.week = day;
    }
    return { ...current, entries, awards };
  });
}
export function forgetEntry(id: string) {
  return change((current) => ({ ...current, entries: current.entries.filter((e) => e.id !== id) }));
}
export function toggleJournalGroup(group: JournalGroup) {
  return change((current) => ({
    ...current,
    paused: current.paused.includes(group)
      ? current.paused.filter((item) => item !== group)
      : [...current.paused, group],
  }));
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
export function useJournal() {
  useEffect(() => {
    void load().catch(() => undefined);
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
}
