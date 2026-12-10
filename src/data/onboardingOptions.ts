type Option = { value: string; label: string; description?: string };

export const choiceOptions = {
  faithExperience: [
    { value: "new", label: "Ich bin neu im Glauben", description: "Ich fange gerade erst an" },
    { value: "growing", label: "Ich wachse im Glauben", description: "Ich lese regelmäßig und lerne dazu" },
    { value: "experienced", label: "Ich glaube schon lange", description: "Die Bibel begleitet mich schon lange" },
    { value: "curious", label: "Ich bin neugierig", description: "Ich möchte einfach mehr erfahren" },
  ],
  goals: [
    { value: "daily", label: "Eine tägliche Gewohnheit aufbauen" },
    { value: "study", label: "Die Bibel besser verstehen" },
    { value: "comfort", label: "Durch eine schwierige Zeit gehen" },
    { value: "confession", label: "Mich auf eine Beichte vorbereiten" },
    { value: "community", label: "Gemeinschaft & Austausch finden" },
    { value: "closer-to-god", label: "Näher zu Gott kommen" },
  ],
  interests: [
    { value: "worries", label: "Angst & Sorgen" },
    { value: "relationships", label: "Beziehungen" },
    { value: "forgiveness", label: "Vergebung" },
    { value: "gratitude", label: "Dankbarkeit" },
    { value: "wisdom", label: "Weisheit" },
    { value: "grief", label: "Trauer & Trost" },
    { value: "doubt", label: "Zweifel & Fragen" },
  ],
  contentTypes: [
    { value: "prayers", label: "Gebete" },
    { value: "verses", label: "Bibelverse" },
    { value: "affirmations", label: "Affirmationen" },
    { value: "quotes", label: "Zitate" },
  ],
  strugglingWith: [
    { value: "purpose", label: "Sinn & Orientierung" },
    { value: "stress", label: "Stress & Erschöpfung" },
    { value: "loneliness", label: "Einsamkeit & Liebeskummer" },
    { value: "finances", label: "Finanzen & Versorgung" },
    { value: "anxiety", label: "Angst & Sorgen" },
    { value: "temptation", label: "Sucht & Versuchung" },
  ],
  gratefulFor: [
    { value: "family", label: "Freunde & Familie" },
    { value: "faith", label: "Glaube" },
    { value: "work", label: "Arbeit" },
    { value: "health", label: "Gesundheit" },
    { value: "congregation", label: "Gemeinde" },
    { value: "other", label: "Sonstiges" },
  ],
  habitHelper: [
    { value: "reminders", label: "Regelmäßige Erinnerungen" },
    { value: "progress", label: "Meinen Fortschritt verfolgen" },
    { value: "quizzes", label: "Aktives Lernen mit Quizzes" },
    { value: "prayers", label: "Personalisierte Gebete" },
    { value: "widget", label: "Ein Home-/Sperrbildschirm-Widget" },
    { value: "undecided", label: "Ich weiß es noch nicht" },
  ],
} satisfies Record<string, Option[]>;
