import type { Task } from "@/types/task";
import { formatDueLabel, formatFullDueLabel } from "@/utils/date";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";

const DELETE_DURATION = 260;

function Checkbox({ checked }: { checked: boolean }) {
  const progress = useSharedValue(checked ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(checked ? 1 : 0, { duration: 180 });
  }, [checked, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ["#FFFFFF", "#284B63"],
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      ["#353535", "#284B63"],
    ),
  }));

  return (
    <Animated.View
      style={animatedStyle}
      className="h-8 w-8 items-center justify-center rounded-full border-2"
    >
      {checked ? (
        <Animated.View entering={ZoomIn.duration(160)}>
          <Ionicons name="checkmark" size={18} color="#FFFFFF" />
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

type Props = {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  showFullDate?: boolean;
};

export function TaskCard({
  task,
  onToggle,
  onDelete,
  onEdit,
  showFullDate = false,
}: Props) {
  const { width } = useWindowDimensions();
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const deleting = useRef(false);

  const slideStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  const handleDelete = () => {
    if (deleting.current) return;
    deleting.current = true;

    translateX.value = withTiming(-width, {
      duration: DELETE_DURATION,
      easing: Easing.in(Easing.quad),
    });
    opacity.value = withTiming(0, { duration: DELETE_DURATION });

    setTimeout(() => onDelete(task.id), DELETE_DURATION);
  };

  const due = task.dueAt
    ? (showFullDate ? formatFullDueLabel : formatDueLabel)(new Date(task.dueAt))
    : null;
  const hasNotes = Boolean(task.notes?.trim());
  const hasReminder = task.dueAt !== null && task.reminderMintes !== null;

  const renderDeleteAction = () => (
    <Pressable
      onPress={handleDelete}
      accessibilityRole="button"
      accessibilityLabel={`Delete ${task.title}`}
      className="ml-3 w-20 items-center justify-center rounded-2xl bg-red-600"
    >
      <Ionicons name="trash-outline" size={24} color="#FFFFFF" />
    </Pressable>
  );

  return (
    <Animated.View style={slideStyle}>
      <ReanimatedSwipeable
        friction={2}
        rightThreshold={40}
        overshootRight={false}
        renderRightActions={renderDeleteAction}
      >
        <Pressable
          onPress={() => onEdit(task.id)}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${task.title}`}
          className="flex-row items-center rounded-2xl border border-border bg-background px-5 py-4"
        >
          <View
            className="mr-4 h-8 w-1 rounded-full"
            style={{ backgroundColor: task.color }}
          />

          <View className="flex-1">
            <Text
              className={`font-sans-medium text-lg ${
                task.completed ? "text-muted line-through" : "text-foreground"
              }`}
            >
              {task.title}
            </Text>

            {due || hasNotes || hasReminder ? (
              <View className="flex-row items-center gap-2">
                {due ? (
                  <Text className="font-sans text-base text-inactive">
                    {due}
                  </Text>
                ) : null}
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
          </View>

          <Pressable
            onPress={() => onToggle(task.id)}
            hitSlop={12}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: task.completed }}
            accessibilityLabel={`Complete ${task.title}`}
          >
            <Checkbox checked={task.completed} />
          </Pressable>
        </Pressable>
      </ReanimatedSwipeable>
    </Animated.View>
  );
}
