import { uuid } from "expo";
import Constants from "expo-constants";
import { Platform } from "react-native";

export function newDeviceRequestId(): string {
  if (Platform.OS !== "web" || typeof globalThis.crypto?.randomUUID === "function") return uuid.v4();
  // Browser LAN tests may expose getRandomValues but not randomUUID outside TLS.
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (n) => n.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

function apiBase(): URL | null {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  const localTest = __DEV__ || process.env.EXPO_PUBLIC_TEST_LAN === "1";
  if (!configured && !localTest) return null;
  try {
    const hostUri = Constants.expoConfig?.hostUri;
    const host = hostUri ? new URL("http://" + hostUri).hostname
      : Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1";
    const url = new URL(configured || ("http://" + host + ":8000"));
    if (url.username || url.password || url.search || url.hash) return null;
    if (url.protocol === "https:") return url;
    const privateHost = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|[\w.-]+\.local)$/.test(url.hostname);
    return localTest && url.protocol === "http:" && privateHost ? url : null;
  } catch { return null; }
}

export function apiUrl(path: string): string | null {
  const base = apiBase();
  return base ? base.toString().replace(/\/+$/, "") + "/" + path.replace(/^\/+/, "") : null;
}

export function usesUnencryptedLan(): boolean {
  const base = apiBase();
  return base?.protocol === "http:" && !["localhost", "127.0.0.1", "[::1]", "10.0.2.2"].includes(base.hostname);
}

export class ApiError extends Error {
  constructor(public readonly status: number, message: string, public readonly version?: number) { super(message); }
}

export async function apiRequest(path: string, method: string, body?: unknown, token?: string) {
  const url = apiUrl(path);
  if (!url) throw new Error("Für diesen Build ist kein geeigneter Bibelserver eingerichtet.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = "Bearer " + token;
    const res = await fetch(url, { method, headers, signal: controller.signal,
      body: body === undefined ? undefined : JSON.stringify(body), redirect: "error", credentials: "omit" });
    const data = res.status === 204 ? undefined : await res.json();
    if (!res.ok) throw new ApiError(res.status, typeof data?.detail === "string" ? data.detail
      : "Der Bibelserver konnte die Änderung nicht verarbeiten.", data?.version);
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error("Der Bibelserver ist nicht erreichbar. Bitte versuche es erneut.");
  } finally { clearTimeout(timer); }
}

export type FeedbackInput = {
  category: "improvement" | "book" | "bug"; text: string; book?: string; language?: string;
};

let feedbackRetry: { serialized: string; id: string } | undefined;

export async function submitFeedback(input: FeedbackInput): Promise<void> {
  const payload = { category: input.category, text: input.text.trim(),
    ...(input.category === "book" ? { book: input.book?.trim() || "", language: input.language?.trim() || "" } : {}) };
  if (!payload.text || payload.text.length > 2000) throw new Error("Bitte schreibe zwischen 1 und 2.000 Zeichen.");
  const serialized = JSON.stringify(payload);
  if (feedbackRetry?.serialized !== serialized) feedbackRetry = { serialized, id: newDeviceRequestId() };
  const id = feedbackRetry.id;
  const receipt = await apiRequest("/feedback", "POST", { id, ...payload });
  if (receipt?.received !== true) throw new Error("Der Empfang der Rückmeldung wurde nicht bestätigt.");
  if (feedbackRetry?.id === id) feedbackRetry = undefined;
}
