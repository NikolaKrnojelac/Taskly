export type Task = {
  id: string;
  title: string;
  notes?: string;
  color: string;
  completed: boolean;
  dueAt: string | null;
  completedAt: string | null;
  reminderMintes: number | null;
};

export type TaskDraft = {
  title: string;
  notes?: string;
  color: string;
  dueAt: string | null;
  reminderMintes: number | null;
};
