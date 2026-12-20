import {
  cancelTaskReminder,
  scheduleTaskReminder,
} from "@/services/notifications";
import type { Task, TaskDraft } from "@/types/task";
import { generateId } from "@/utils/id";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type TaskState = {
  tasks: Task[];
  composerOpen: boolean;
  editingId: string | null;
  addTask: (draft: TaskDraft) => void;
  updateTask: (id: string, draft: TaskDraft) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  openComposer: () => void;
  closeComposer: () => void;
  startEditing: (id: string) => void;
  stopEditing: () => void;
};

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      composerOpen: false,
      editingId: null,

      addTask: (draft) => {
        const task: Task = {
          ...draft,
          id: generateId(),
          completed: false,
          completedAt: null,
        };
        set((state) => ({
          tasks: [task, ...state.tasks],
          composerOpen: false,
        }));
        void scheduleTaskReminder(task);
      },

      updateTask: (id, draft) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...draft } : task,
          ),
          editingId: null,
        }));

        const task = get().tasks.find((t) => t.id === id);
        if (task) void scheduleTaskReminder(task);
      },

      toggleTask: (id) => {
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;
            return task.completed
              ? { ...task, completed: false, completedAt: null }
              : {
                  ...task,
                  completed: true,
                  completedAt: new Date().toISOString(),
                };
          }),
        }));

        const task = get().tasks.find((t) => t.id === id);
        if (!task) return;
        if (task.completed) void cancelTaskReminder(id);
        else void scheduleTaskReminder(task);
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        }));
        void cancelTaskReminder(id);
      },

      openComposer: () => set({ composerOpen: true, editingId: null }),
      closeComposer: () => set({ composerOpen: false }),
      startEditing: (id) => set({ editingId: id, composerOpen: false }),
      stopEditing: () => set({ editingId: null }),
    }),

    {
      name: "taskly-storage",
      storage: createJSONStorage(() => AsyncStorage),

      partialize: (state) => ({ tasks: state.tasks }),

      version: 2,
      migrate: (persisted, version) => {
        const state = persisted as { tasks?: Record<string, unknown>[] };
        let tasks = state.tasks ?? [];

        if (version < 1) {
          tasks = tasks.map((old) => {
            const { time: _time, ...rest } = old;
            return { dueAt: null, reminderMinutes: null, ...rest };
          });
        }

        if (version < 2) {
          tasks = tasks.map((task) => ({ completedAt: null, ...task }));
        }

        return { tasks } as unknown as { tasks: Task[] };
      },
    },
  ),
);
