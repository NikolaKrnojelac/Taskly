import { useTaskStore } from "@/store/useTaskStore";
import type { Task, TaskDraft } from "@/types/task";
import { memo } from "react";
import { TaskCard } from "./taskCard";
import { TaskComposer } from "./taskComposer";

type Props = {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSaved?: (draft: TaskDraft) => void;
  showFullDate?: boolean;
};

export const TaskItem = memo(function TaskItem({
  task,
  onToggle,
  onDelete,
  onSaved,
  showFullDate = false,
}: Props) {
  const editing = useTaskStore((s) => s.editingId === task.id);
  const startEditing = useTaskStore((s) => s.startEditing);
  const stopEditing = useTaskStore((s) => s.stopEditing);
  const updateTask = useTaskStore((s) => s.updateTask);

  if (editing) {
    return (
      <TaskComposer
        initialTask={task}
        defaultDate={task.dueAt ? new Date(task.dueAt) : new Date()}
        onSubmit={(draft) => {
          updateTask(task.id, draft);
          onSaved?.(draft);
          stopEditing();
        }}
        onClose={stopEditing}
      />
    );
  }

  return (
    <TaskCard
      task={task}
      onToggle={onToggle}
      onDelete={onDelete}
      onEdit={() => startEditing(task.id)}
      showFullDate={showFullDate}
    />
  );
});
