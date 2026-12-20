import type { Task } from "@/types/task";
import { formatFullDueLabel } from "@/utils/date";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const CHANNEL_ID = "reminders";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupNotifications(): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Task reminders",
      importance: Notifications.AndroidImportance.HIGH,
    });
  } catch (error) {
    console.warn("Notification channel setup failed", error);
  }
}

export async function hasNotificationPermission(): Promise<boolean> {
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
}

export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function schedule(task: Task): Promise<void> {
  if (task.completed || !task.dueAt || task.reminderMintes === null) return;

  const due = new Date(task.dueAt);
  const when = new Date(due.getTime() - task.reminderMintes * 60 * 1000);
  if (when.getTime() <= Date.now()) return; // vreme remindera je već prošlo

  await Notifications.scheduleNotificationAsync({
    identifier: task.id,
    content: {
      title: task.title,
      body: `Due ${formatFullDueLabel(due)}`,
      data: { taskId: task.id, dueAt: task.dueAt },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: when,
      channelId: CHANNEL_ID,
    },
  });
}

export async function cancelTaskReminder(id: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch (error) {
    console.warn("Cancel reminder failed", error);
  }
}

export async function scheduleTaskReminder(task: Task): Promise<void> {
  try {
    await cancelTaskReminder(task.id);
    if (!(await hasNotificationPermission())) return;
    await schedule(task);
  } catch (error) {
    console.warn("Schedule reminder failed", error);
  }
}

export async function syncReminders(tasks: Task[]): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!(await hasNotificationPermission())) return;
    await Promise.all(tasks.map(schedule));
  } catch (error) {
    console.warn("Reminder sync failed", error);
  }
}
