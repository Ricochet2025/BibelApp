import { requireOptionalNativeModule } from "expo";
import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { defaultCalendar, type CalendarPreference } from "../data/calendarOptions";
import { getOnboardingProfile } from "./profile";

type WidgetBridge = { setCalendar(value: CalendarPreference): Promise<void> };

export function useWidgetCalendar(calendar?: CalendarPreference) {
  useEffect(() => {
    if (Platform.OS !== "ios") return;
    const widget = requireOptionalNativeModule<WidgetBridge>("DailyVerseWidgetBridge");
    if (!widget) return;
    let active = true;
    const update = async () => {
      // The persisted preference may still be loading when the app first mounts.
      const preference = calendar ?? (await getOnboardingProfile())?.calendar ?? defaultCalendar;
      if (active) await widget.setCalendar(preference);
    };
    const sync = () => { void update().catch(() => { /* Retry after the next device unlock. */ }); };
    sync();
    const subscription = AppState.addEventListener("change", state => { if (state === "active") sync(); });
    return () => { active = false; subscription.remove(); };
  }, [calendar]);
}
