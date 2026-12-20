import type { Task, TaskDraft } from "@/types/task";
import { memo } from "react";
import { Text, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeOutLeft,
  LinearTransition,
} from "react-native-reanimated";
import { TaskItem } from "./taskItem";

type Props = {
  title: string;
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSaved?: (draft: TaskDraft) => void;
  showFullDate?: boolean;
};

export const UpcomingSection = memo(function UpcomingSection({
  title,
  tasks,
  onToggle,
  onDelete,
  onSaved,
  showFullDate = false,
}: Props) {
  return (
    <Animated.View layout={LinearTransition.duration(250)}>
      <Text className="font-sans-medium text-2xl text-foreground">{title}</Text>

      <View className="mt-4 gap-3">
        {tasks.map((task, index) => (
          <Animated.View
            key={task.id}
            entering={FadeInDown.delay(Math.min(index, 6) * 40).duration(250)}
            exiting={FadeOutLeft.duration(200)}
            layout={LinearTransition.duration(250)}
          >
            <TaskItem
              task={task}
              onToggle={onToggle}
              onDelete={onDelete}
              onSaved={onSaved}
              showFullDate={showFullDate}
            />
          </Animated.View>
        ))}
      </View>
    </Animated.View>
  );
});
