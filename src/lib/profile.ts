import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useSyncExternalStore } from "react";
import { AppState, Platform } from "react-native";
import { ApiError, apiRequest, newDeviceRequestId } from "./api";
import { changedFields, normalizeProfile, remoteProfile, type OnboardingProfile, type ProfileInput, type RemoteFields } from "./profileData";

const KEY = "onboarding_profile";
type Sync = { token: string | null; version: number; patch: Partial<RemoteFields> | null; op: string | null; deletes: string[] };
type Status = "local" | "pending" | "synced" | "error";
const emptySync = (): Sync => ({ token: null, version: 0, patch: null, op: null, deletes: [] });
let profile: OnboardingProfile | null = null;
let sync = emptySync();
let status: Status = "local";
let loaded: Promise<void> | null = null;
let writing = Promise.resolve();
let flight: Promise<void> | null = null;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let retryDelay = 5000;
const listeners = new Set<() => void>();

function emit() { listeners.forEach((listener) => listener()); }
function setStatus(value: Status) { if (status !== value) { status = value; emit(); } }
function currentStatus(): Status {
  if (sync.deletes.length || sync.patch) return "pending";
  return profile?.profileSyncEnabled ? "synced" : "local";
}
function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
function exclusive<T>(work: () => Promise<T>): Promise<T> {
  const operation = writing.then(work);
  writing = operation.then(() => undefined, () => undefined);
  return operation;
}

function load() {
  if (!loaded) loaded = AsyncStorage.getItem(KEY).then((value) => {
    if (value) {
      let raw;
      try { raw = JSON.parse(value); } catch { raw = null; }
      if (raw && typeof raw === "object" && !Array.isArray(raw)) {
        profile = normalizeProfile(raw);
        if (raw._sync?.deletes && Array.isArray(raw._sync.deletes)) sync = raw._sync;
        if (!sync.token && profile.profileSyncEnabled) {
          profile = { ...profile, profileSyncEnabled: false, traditionsSyncEnabled: false };
        }
      }
    }
    status = currentStatus();
    emit();
    AppState.addEventListener("change", (state) => { if (state === "active") void retryProfileSync(); });
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.addEventListener("online", () => { void retryProfileSync(); });
    }
    if (sync.token || sync.deletes.length) queueMicrotask(() => { void retryProfileSync(); });
  }).catch((error) => { loaded = null; throw error; });
  return loaded;
}

// Profile changes and their outstanding writes/deletions survive as one AsyncStorage value.
async function commit(next: OnboardingProfile, nextSync: Sync) {
  await AsyncStorage.setItem(KEY, JSON.stringify({ ...next, _sync: nextSync }));
  profile = next; sync = nextSync; status = currentStatus(); emit();
}

export async function getOnboardingProfile(): Promise<OnboardingProfile | null> {
  await load(); await writing; return profile;
}

function writeOnboardingProfile(fields: Partial<OnboardingProfile>, onlyIfMissing: boolean): Promise<OnboardingProfile> {
  return exclusive(async () => {
    await load();
    const before = profile;
    if (onlyIfMissing && before) return before;
    const next = normalizeProfile({ ...before, ...fields });
    let meta = sync;
    if (!next.profileSyncEnabled && meta.token) {
      meta = { ...emptySync(), deletes: [...meta.deletes, meta.token] };
    } else if (next.profileSyncEnabled) {
      const current = remoteProfile(next);
      if (!meta.token) {
        const token = (newDeviceRequestId() + newDeviceRequestId()).replace(/-/g, "").toLowerCase();
        meta = { ...meta, token, version: 0, patch: current, op: newDeviceRequestId() };
      } else if (before) {
        const diff = changedFields(remoteProfile(before), current);
        if (Object.keys(diff).length) meta = { ...meta, patch: { ...meta.patch, ...diff }, op: newDeviceRequestId() };
      }
    }
    await commit(next, meta);
    if (meta.patch || meta.deletes.length) void retryProfileSync();
    return next;
  });
}

export function updateOnboardingProfile(fields: Partial<OnboardingProfile>): Promise<OnboardingProfile> {
  return writeOnboardingProfile(fields, false);
}

export function createOnboardingProfile(value: ProfileInput): Promise<OnboardingProfile> {
  return writeOnboardingProfile(value, true);
}

export async function saveOnboardingProfile(value: ProfileInput): Promise<void> {
  await updateOnboardingProfile(value);
}

function useProfileValue<T>(snapshot: () => T): T {
  const value = useSyncExternalStore(subscribe, snapshot, snapshot);
  useEffect(() => { void load().catch(() => setStatus("error")); }, []);
  return value;
}
export function useProfile() { return useProfileValue(() => profile); }
export function useProfileSyncStatus() { return useProfileValue(() => status); }

type Snapshot = { version: number; profile: RemoteFields };

function serverSnapshot(value: unknown): Snapshot {
  const data = value as Snapshot | undefined;
  if (!data || !Number.isSafeInteger(data.version) || data.version < 1 || typeof data.profile !== "object"
      || !data.profile || !Array.isArray(data.profile.goals) || !Array.isArray(data.profile.scriptureInterests)) {
    throw new Error("Unvollständige Profilantwort.");
  }
  return data;
}

function mergeRemote(local: OnboardingProfile, remote: RemoteFields): OnboardingProfile {
  const knownGoals = new Set(remoteProfile(local).goals);
  const localOnlyGoals = local.goals.filter((goal) => !knownGoals.has(goal));
  return normalizeProfile({ ...local, name: remote.name, source: remote.source,
    goals: [...remote.goals, ...localOnlyGoals], scriptureInterests: remote.scriptureInterests,
    calendar: remote.calendar ?? local.calendar, textSize: remote.textSize, traditionsSyncEnabled: local.traditionsSyncEnabled && remote.traditionsSyncEnabled,
    traditions: local.traditionsSyncEnabled && remote.traditionsSyncEnabled ? remote.traditions : local.traditions });
}

async function synchronize() {
  await load();
  let pull = true;
  let conflicts = 0;
  while (true) {
    await writing;
    const sent = sync;
    const deletion = sent.deletes[0];
    if (deletion) {
      await apiRequest("/profile", "DELETE", undefined, deletion);
      await exclusive(async () => {
        if (profile) await commit(profile, { ...sync, deletes: sync.deletes.filter((key) => key !== deletion) });
      });
      continue;
    }
    if (!sent.token || (!sent.patch && !pull)) return;
    pull = false;
    try {
      const value = sent.patch
        ? await apiRequest("/profile", "PATCH", { consent: true, expectedVersion: sent.version,
            operationId: sent.op, changes: sent.patch }, sent.token)
        : await apiRequest("/profile", "GET", undefined, sent.token);
      const acknowledged = serverSnapshot(value);
      await exclusive(async () => {
        if (!profile || sync.token !== sent.token) return;
        // A later local edit gets its own request; never apply stale fields over it.
        if (sync.op !== sent.op) {
          await commit(profile, { ...sync, version: acknowledged.version });
        } else {
          await commit(mergeRemote(profile, acknowledged.profile), { ...sync, version: acknowledged.version, op: null, patch: null });
        }
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409 && Number.isSafeInteger(error.version) && conflicts++ < 3) {
        await exclusive(async () => {
          if (profile && sync.token === sent.token) await commit(profile, { ...sync, version: error.version! });
        });
        continue;
      }
      if (error instanceof ApiError && (error.status === 410 || (error.status === 404 && !sent.patch))) {
        await exclusive(async () => {
          if (profile && sync.token === sent.token) await commit({ ...profile, profileSyncEnabled: false,
            traditionsSyncEnabled: false }, { ...emptySync(), deletes: sync.deletes });
        });
        continue;
      }
      throw error;
    }
  }
}

export function retryProfileSync(): Promise<void> {
  if (flight) return flight;
  if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
  flight = synchronize().then(() => { retryDelay = 5000; setStatus(currentStatus()); }).catch(() => {
    setStatus("error");
    if (sync.patch || sync.deletes.length) {
      retryTimer = setTimeout(() => { if (AppState.currentState !== "background") void retryProfileSync(); }, retryDelay);
      retryDelay = Math.min(300000, retryDelay * 2);
    }
  }).finally(() => {
    flight = null;
    // A settings change can have been queued while a previous request completed.
    if (status === "pending") queueMicrotask(() => { void retryProfileSync(); });
  });
  return flight;
}
