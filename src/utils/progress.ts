import type { Task } from "@/types/task";
import { formatDateLabel, getWeekDays, isSameDay } from "./date";

export type completedGroup = { key: string; label: string; tasks: Task[] };

export function getCompletedTasks(tasks: Task[]): Task[] {
  return tasks
    .filter((tasks) => tasks.completed)
    .sort((a, b) => {
      if (a.completedAt && b.completedAt) {
        return b.completedAt.localeCompare(a.completedAt);
      }
      if (a.completedAt) return -1;
      if (b.completedAt) return 1;
      return 0;
    });
}

export function countOn(tasks: Task[], day: Date): number {
  return tasks.filter(
    (task) => task.completedAt && isSameDay(new Date(task.completedAt), day),
  ).length;
}

export function weekStats(tasks: Task[], reference: Date = new Date()) {
  const days = getWeekDays(reference).map((day) => ({
    day,
    count: countOn(tasks, day),
  }));

  return { days, total: days.reduce((sum, d) => sum + d.count, 0) };
}

export function groupCompleted(
  tasks: Task[],
  now: Date = new Date(),
): completedGroup[] {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const groups: completedGroup[] = [];

  for (const task of getCompletedTasks(tasks)) {
    let key = "earlier";
    let label = "Earlier";

    if (task.completedAt) {
      const date = new Date(task.completedAt);
      key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      label = isSameDay(date, now)
        ? "Today"
        : isSameDay(date, yesterday)
          ? "Yesterday"
          : formatDateLabel(date);
    }

    const last = groups[groups.length - 1];
    if (last && last.key === key) last.tasks.push(task);
    else groups.push({ key, label, tasks: [task] });
  }

  return groups;
}
