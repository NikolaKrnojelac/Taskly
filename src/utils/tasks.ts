import { normalizeText } from "@/utils/text";
import type { Task } from "../types/task";
import { dayKey, isSameDay } from "./date";

export function sortByDue(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.dueAt && b.dueAt) return a.dueAt.localeCompare(b.dueAt);

    if (a.dueAt) return -1;
    if (b.dueAt) return 1;
    return 0;
  });
}

export function tasksForDay(tasks: Task[], day: Date): Task[] {
  return sortByDue(tasks).filter(
    (task) => !task.dueAt || isSameDay(new Date(task.dueAt), day),
  );
}

export function dayHasOpenTasks(tasks: Task[], day: Date): boolean {
  return tasks.some(
    (task) =>
      !task.completed && task.dueAt && isSameDay(new Date(task.dueAt), day),
  );
}

export function searchTasks(tasks: Task[], query: string): Task[] {
  const needle = normalizeText(query.trim());
  if (!needle) return [];

  return sortByDue(tasks).filter((task) =>
    normalizeText(`${task.title} ${task.notes ?? ""}`).includes(needle),
  );
}

export function getOpenTaskDays(tasks: Task[]): Set<string> {
  const days = new Set<string>();
  for (const task of tasks) {
    if (!task.completed && task.dueAt) days.add(dayKey(new Date(task.dueAt)));
  }
  return days;
}

export function tasksOnDay(tasks: Task[], day: Date): Task[] {
  return sortByDue(tasks).filter(
    (task) => task.dueAt && isSameDay(new Date(task.dueAt), day),
  );
}
