import { useEffect, useState } from "react";
import { Pressable, Switch, Text, TextInput, View } from "react-native";
import { getReminder, setReminder, reminderNames, type ReminderKind, type Reminder } from "../lib/reminders";
import { useColors } from "../theme";
const days = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export function ReminderChoices() {
  const colors = useColors(),
    [kind, choose] = useState<ReminderKind>("devotion"),
    [draft, edit] = useState<Reminder | null>(null);
  const [busy, working] = useState(false),
    [message, notify] = useState("");
  useEffect(() => {
    let live = true;
    getReminder(kind)
      .then((r) => {
        if (live) edit(r);
      })
      .catch(() => {
        if (live) notify("Die Erinnerung konnte nicht geladen werden.");
      });
    return () => {
      live = false;
    };
  }, [kind]);
  const button = (label: string, action: () => void, active = false) => (
    <Pressable
      key={label}
      disabled={busy}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={action}
      style={{
        minHeight: 44,
        justifyContent: "center",
        paddingHorizontal: 11,
        borderRadius: 10,
        backgroundColor: active ? colors.sage : colors.surface,
      }}
    >
      <Text style={{ color: colors.primary }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {(Object.keys(reminderNames) as ReminderKind[]).map((k) =>
          button(
            reminderNames[k],
            () => {
              if (kind !== k) {
                edit(null);
                notify("");
                choose(k);
              }
            },
            kind === k,
          ),
        )}
      </View>
      {draft && (
        <>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: colors.text }}>{reminderNames[kind]} erinnern</Text>
            <Switch
              disabled={busy}
              accessibilityLabel="Erinnerung aktiv"
              value={draft.enabled}
              onValueChange={(enabled) => edit({ ...draft, enabled })}
            />
          </View>
          {draft.enabled && (
            <>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5 }}>
                {[1, 2, 3, 4, 5, 6, 0].map((d) =>
                  button(
                    days[d],
                    () =>
                      edit({
                        ...draft,
                        days: draft.days.includes(d) ? draft.days.filter((v) => v !== d) : [...draft.days, d],
                      }),
                    draft.days.includes(d),
                  ),
                )}
              </View>
              <Text style={{ color: colors.text }}>Uhrzeit</Text>
              <TextInput
                accessibilityLabel="Uhrzeit"
                editable={!busy}
                value={draft.time}
                placeholder="08:00"
                onChangeText={(time) => edit({ ...draft, time })}
                style={{
                  padding: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 9,
                  color: colors.text,
                }}
              />
            </>
          )}
          {button(
            busy ? "Wird gespeichert …" : "Zeitplan speichern",
            async () => {
              working(true);
              notify("");
              try {
                await setReminder(kind, draft);
                notify(draft.enabled ? "Erinnerung eingerichtet." : "Erinnerung ausgeschaltet.");
              } catch (e) {
                notify(e instanceof Error ? e.message : "Der Zeitplan konnte nicht gespeichert werden.");
              } finally {
                working(false);
              }
            },
            true,
          )}
        </>
      )}
      <Text accessibilityLiveRegion="polite" style={{ color: colors.textMuted }}>
        {message}
      </Text>
    </View>
  );
}
