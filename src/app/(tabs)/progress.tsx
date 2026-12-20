import { useTaskStoreHydrated } from "@/hooks/useTaskStoreHydrated";
import { useTaskStore } from "@/store/useTaskStore";
import { countOn, groupCompleted, weekStats } from "@/utils/progress";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NoTasksProgress } from "../../components/home/noTasksProgress";
import { WeekChart } from "../../components/progress/weekChart";
import { TaskItem } from "../../components/tasks/taskItem";

function StatCard({ value, label }: { value: number; label: string }) {
  return (
    <View className="flex-1 rounded-2xl border border-border px-4 py-4">
      <Text className="font-sans-semibold text-3xl text-foreground">
        {value}
      </Text>
      <Text className="mt-1 font-sans text-sm text-muted">{label}</Text>
    </View>
  );
}

export default function Progress() {
  const insets = useSafeAreaInsets();
  const hydrated = useTaskStoreHydrated();
  const tasks = useTaskStore((s) => s.tasks);
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);

  const [replayKey, setReplayKey] = useState(0);
  useFocusEffect(
    useCallback(() => {
      setReplayKey((k) => k + 1);
    }, []),
  );

  const stats = useMemo(() => {
    const now = new Date();
    return {
      today: countOn(tasks, now),
      week: weekStats(tasks, now),
      allTime: tasks.filter((task) => task.completed).length,
      groups: groupCompleted(tasks, now),
    };
  }, [tasks]);

  if (!hydrated) {
    return <View className="flex-1 bg-background" />;
  }

  return (
    <View
      className="flex-1 bg-background px-5"
      style={{ paddingTop: insets.top + 24 }}
    >
      <Text className="font-sans-semibold text-3xl text-foreground">
        Progress
      </Text>

      <ScrollView
        className="mt-6 flex-1"
        contentContainerStyle={{ paddingBottom: 24, gap: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row gap-3">
          <StatCard value={stats.today} label="Today" />
          <StatCard value={stats.week.total} label="This week" />
          <StatCard value={stats.allTime} label="All time" />
        </View>

        <View className="rounded-2xl border border-border px-4 py-5">
          <Text className="mb-5 font-sans-medium text-lg text-foreground">
            Week overview
          </Text>
          <WeekChart key={replayKey} days={stats.week.days} />
        </View>

        <View>
          <Text className="font-sans-medium text-2xl text-foreground">
            Completed
          </Text>

          {stats.groups.length === 0 ? (
            <NoTasksProgress />
          ) : (
            <View className="mt-4 gap-6">
              {stats.groups.map((group) => (
                <View key={group.key}>
                  <Text className="font-sans-medium text-base text-muted">
                    {group.label}
                  </Text>
                  <View className="mt-3 gap-3">
                    {group.tasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onToggle={toggleTask}
                        onDelete={deleteTask}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
