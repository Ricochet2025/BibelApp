import { defaultCalendar, type CalendarPreference } from "./calendarOptions";
import { findTodayReading, todayReadings, type TodayReading } from "./todayReadings";
import { createDailySelector } from "./todayCalendarRules";

export type { CalendarPreference } from "./calendarOptions";
export type TodayPlan = { reading: TodayReading; occasion?: string };

const selectDay = createDailySelector(todayReadings.map(reading => reading.id));

export function todayPlan(date: Date, calendar: CalendarPreference = defaultCalendar): TodayPlan {
  const { id, occasion } = selectDay(date, calendar);
  const reading = findTodayReading(id);
  if (!reading) throw new Error(`Kalenderlesung fehlt: ${id}`);
  return { reading, occasion };
}
