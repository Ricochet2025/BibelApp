import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { router } from "expo-router";
import { useEffect } from "react";

export const reminderNames = { verse: "Tagesvers", devotion: "Andacht", lesson: "Lektion" } as const;
export type ReminderKind = keyof typeof reminderNames;
export type Reminder = { enabled: boolean; days: number[]; time: string };
const key = "mein-weg-erinnerung/";
export async function getReminder(kind: ReminderKind): Promise<Reminder> {
  const raw = await AsyncStorage.getItem(key + kind);
  return raw ? JSON.parse(raw) : { enabled: false, days: [1, 2, 3, 4, 5], time: "08:00" };
}
let pending = Promise.resolve();
export function setReminder(kind: ReminderKind, plan: Reminder) {
  const work = pending.then(async () => {
    if (Platform.OS === "web")
      throw Error("Geräteerinnerungen kannst du in der iPhone- oder Android-App einrichten.");
    const N = await import("expo-notifications");
    if (plan.enabled) {
      if (!plan.days.length || !/^([01]\d|2[0-3]):[0-5]\d$/.test(plan.time))
        throw Error("Bitte wähle mindestens einen Tag und eine Uhrzeit im Format 08:00.");
      if (Platform.OS === "android")
        await N.setNotificationChannelAsync("andachten", {
          name: "Bibel-Erinnerungen",
          importance: N.AndroidImportance.DEFAULT,
        });
      let permission = await N.getPermissionsAsync();
      if (!permission.granted && permission.canAskAgain) permission = await N.requestPermissionsAsync();
      if (!permission.granted)
        throw Error("Mitteilungen sind ausgeschaltet. Du kannst sie in den Geräteeinstellungen erlauben.");
    }
    const prefix = key + kind + "/";
    const old = (await N.getAllScheduledNotificationsAsync()).filter((r) => r.identifier.startsWith(prefix));
    const added: string[] = [];
    try {
      const [hour, minute] = plan.time.split(":").map(Number);
      if (plan.enabled)
        for (const d of plan.days) {
          const identifier = prefix + d + "/" + plan.time;
          if (!old.some((r) => r.identifier === identifier)) {
            await N.scheduleNotificationAsync({
              identifier,
              content: {
                title: reminderNames[kind],
                body: {
                  verse: "Dein Vers für heute ist da.",
                  devotion: "Ein Moment für deine Andacht.",
                  lesson: "Möchtest du deine Lektion öffnen?",
                }[kind],
                data: { bibelReminder: kind },
              },
              trigger: {
                type: N.SchedulableTriggerInputTypes.WEEKLY,
                weekday: d + 1,
                hour,
                minute,
                channelId: "andachten",
              },
            });
            added.push(identifier);
          }
        }
      for (const r of old) {
        if (!plan.enabled || !plan.days.some((d) => r.identifier === prefix + d + "/" + plan.time))
          await N.cancelScheduledNotificationAsync(r.identifier);
      }
      await AsyncStorage.setItem(key + kind, JSON.stringify(plan));
    } catch (error) {
      await Promise.all(added.map((id) => N.cancelScheduledNotificationAsync(id).catch(() => undefined)));
      for (const r of old)
        await N.scheduleNotificationAsync({
          identifier: r.identifier,
          content: { title: r.content.title, body: r.content.body, data: r.content.data },
          trigger: {
            type: N.SchedulableTriggerInputTypes.WEEKLY,
            weekday: Number(r.identifier.slice(prefix.length).split("/")[0]) + 1,
            hour: Number(r.identifier.slice(-5, -3)),
            minute: Number(r.identifier.slice(-2)),
            channelId: "andachten",
          },
        }).catch(() => undefined);
      throw error;
    }
  });
  pending = work.catch(() => undefined);
  return work;
}
export function useReminderLinks() {
  useEffect(() => {
    if (Platform.OS === "web") return;
    let live = true,
      sub: { remove(): void } | undefined;
    void import("expo-notifications")
      .then((N) => {
        if (!live) return;
        N.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: false,
            shouldSetBadge: false,
          }),
        });
        let last = "";
        function open(response: import("expo-notifications").NotificationResponse | null) {
          if (!response) return;
          const request = response.notification.request,
            kind = request.content.data?.bibelReminder;
          const event = request.identifier + response.notification.date;
          if (event === last || !(kind === "verse" || kind === "devotion" || kind === "lesson")) return;
          last = event;
          N.clearLastNotificationResponse();
          if (kind === "verse") router.push("/(tabs)");
          else router.push({ pathname: "/mein-weg", params: { bereich: kind } });
        }
        sub = N.addNotificationResponseReceivedListener(open);
        open(N.getLastNotificationResponse());
      })
      .catch(() => undefined);
    return () => {
      live = false;
      sub?.remove();
    };
  }, []);
}
