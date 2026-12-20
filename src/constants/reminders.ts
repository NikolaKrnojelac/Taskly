export type ReminderOption = { minutes: number | null; label: string };

export const REMINDER_OPTIONS: ReminderOption[] = [
  { minutes: null, label: "None" },
  { minutes: 0, label: "At time" },
  { minutes: 10, label: "10 min before" },
  { minutes: 60, label: "1 hour before" },
  { minutes: 1440, label: "1 day before" },
];
