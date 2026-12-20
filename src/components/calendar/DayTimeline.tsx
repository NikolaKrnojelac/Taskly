import { useTaskStore } from "@/store/useTaskStore";
import type { Task } from "@/types/task";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useRef } from "react";
import {
    Pressable,
    ScrollView,
    Text,
    View,
    type LayoutChangeEvent,
} from "react-native";
import { TaskComposer } from "../tasks/taskComposer";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DEFAULT_HOUR = 8;
const pad = (n: number) => n.toString().padStart(2, "0");

type Row = { key: string; label: string; task?: Task };

type TaskRowProps = {
  task: Task;
  label: string;
  onLayout?: (event: LayoutChangeEvent) => void;
};

function TaskRow({ task, label, onLayout }: TaskRowProps) {
  const editing = useTaskStore((s) => s.editingId === task.id);
  const startEditing = useTaskStore((s) => s.startEditing);
  const stopEditing = useTaskStore((s) => s.stopEditing);
  const updateTask = useTaskStore((s) => s.updateTask);

  const hasNotes = Boolean(task.notes?.trim());
  const hasReminder = task.reminderMintes !== null;

  if (editing) {
    return (
      <View onLayout={onLayout} className="py-3">
        <TaskComposer
          initialTask={task}
          defaultDate={task.dueAt ? new Date(task.dueAt) : new Date()}
          onSubmit={(draft) => updateTask(task.id, draft)}
          onClose={stopEditing}
        />
      </View>
    );
  }

  return (
    <View onLayout={onLayout} className="flex-row items-center py-3">
      <Text className="w-14 font-sans text-sm text-inactive">{label}</Text>

      <View className="flex-1">
        <Pressable
          onPress={() => startEditing(task.id)}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${task.title}`}
          className="flex-row items-center rounded-full border border-border bg-background px-4 py-3"
        >
          <View
            className="mr-3 h-4 w-1 rounded-full"
            style={{ backgroundColor: task.color }}
          />
          <Text
            numberOfLines={1}
            className={`flex-1 font-sans-semibold text-sm ${
              task.completed ? "text-muted line-through" : "text-foreground"
            }`}
          >
            {task.title}
          </Text>

          {hasReminder || hasNotes ? (
            <View className="ml-3 flex-row items-center gap-2">
              {hasReminder ? (
                <Ionicons
                  name="notifications-outline"
                  size={16}
                  color="#94A3B8"
                />
              ) : null}
              {hasNotes ? (
                <Ionicons
                  name="document-text-outline"
                  size={16}
                  color="#94A3B8"
                />
              ) : null}
            </View>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

type Props = {
  tasks: Task[];
};

export function DayTimeline({ tasks }: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const scrolled = useRef(false);

  const rows = useMemo(() => {
    const list: Row[] = [];
    for (const hour of HOURS) {
      const hourTasks = tasks.filter(
        (task) => task.dueAt && new Date(task.dueAt).getHours() === hour,
      );

      if (hourTasks.length === 0) {
        list.push({ key: `h-${hour}`, label: `${pad(hour)}:00` });
        continue;
      }

      for (const task of hourTasks) {
        const due = new Date(task.dueAt as string);
        list.push({
          key: task.id,
          label: `${pad(due.getHours())}:${pad(due.getMinutes())}`,
          task,
        });
      }
    }
    return list;
  }, [tasks]);

  const anchorKey = rows.find((row) => row.task)?.key ?? `h-${DEFAULT_HOUR}`;

  const handleAnchorLayout = (event: LayoutChangeEvent) => {
    if (scrolled.current) return;
    scrolled.current = true;
    scrollRef.current?.scrollTo({
      y: Math.max(0, event.nativeEvent.layout.y - 8),
      animated: false,
    });
  };

  return (
    <ScrollView
      ref={scrollRef}
      className="mt-4 flex-1"
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {rows.map((row) => {
        const onLayout = row.key === anchorKey ? handleAnchorLayout : undefined;

        if (row.task) {
          return (
            <TaskRow
              key={row.key}
              task={row.task}
              label={row.label}
              onLayout={onLayout}
            />
          );
        }

        return (
          <View
            key={row.key}
            onLayout={onLayout}
            className="min-h-[72px] flex-row items-center"
          >
            <Text className="w-14 font-sans text-sm text-inactive">
              {row.label}
            </Text>
            <View className="flex-1 border-t border-inactive/60" />
          </View>
        );
      })}
    </ScrollView>
  );
}
