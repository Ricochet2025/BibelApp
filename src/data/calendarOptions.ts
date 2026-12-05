export const calendarOptions = [
  { value: "western", label: "Westlicher Kirchenkalender", detail: "Zum Beispiel Advent, Weihnachten am 25. Dezember und Ostern nach westlicher Berechnung." },
  { value: "orthodox", label: "Orthodoxer Kalender (julianisch)", detail: "Feste wie Weihnachten folgen dem alten Kalender. Für Ostern gilt die orthodoxe Berechnung." },
  { value: "none", label: "Ohne kirchliche Festtage", detail: "Lies jeden Tag eine Bibelstelle aus dem fortlaufenden Leseplan." },
] as const;

export type CalendarPreference = typeof calendarOptions[number]["value"];
export const defaultCalendar: CalendarPreference = "western";

export function normalizeCalendar(value: unknown): CalendarPreference {
  return calendarOptions.find((option) => option.value === value)?.value ?? defaultCalendar;
}
