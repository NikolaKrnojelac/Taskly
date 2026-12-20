import { useTaskStoreHydrated } from "@/hooks/useTaskStoreHydrated";
import { useTaskStore } from "@/store/useTaskStore";
import type { TaskDraft } from "@/types/task";
import { formatDateLabel, isSameDay } from "@/utils/date";
import { dayHasOpenTasks, searchTasks, tasksForDay } from "@/utils/tasks";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import Animated, {
    FadeInDown,
    FadeOut,
    FadeOutUp,
    LinearTransition,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EmptyState } from "../../components/home/EmptyState";
import { NoTasks } from "../../components/home/noTasks";
import { SearchBar } from "../../components/home/searchBar";
import { WeekStrip } from "../../components/home/WeekStrip";
import { TaskComposer } from "../../components/tasks/taskComposer";
import { UpcomingSection } from "../../components/tasks/upcomingSection";
import { SoftAppear } from "../../components/ui/SoftAppear";
import { useCompletionGrace } from "../../hooks/useCompletitionGrace";

export default function Home() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  const lastResponse = Notifications.useLastNotificationResponse();

  const hydrated = useTaskStoreHydrated();
  const tasks = useTaskStore((s) => s.tasks);
  const composerOpen = useTaskStore((s) => s.composerOpen);
  const addTask = useTaskStore((s) => s.addTask);
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const openComposer = useTaskStore((s) => s.openComposer);
  const closeComposer = useTaskStore((s) => s.closeComposer);

  const { lingering, keep, release } = useCompletionGrace();

  const searching = query.trim().length > 0;

  const upcoming = useMemo(
    () =>
      tasksForDay(tasks, selectedDate).filter(
        (task) => !task.completed || lingering.includes(task.id),
      ),
    [tasks, selectedDate, lingering],
  );

  const results = useMemo(() => searchTasks(tasks, query), [tasks, query]);

  const handleToggle = useCallback(
    (id: string) => {
      const task = useTaskStore.getState().tasks.find((t) => t.id === id);
      if (!task) return;

      if (task.completed) release(id);
      else keep(id);

      toggleTask(id);
    },
    [keep, release, toggleTask],
  );

  const handleDelete = useCallback(
    (id: string) => {
      release(id);
      deleteTask(id);
    },
    [release, deleteTask],
  );

  const handleAdd = useCallback(
    (draft: TaskDraft) => {
      addTask(draft);
      setQuery("");

      if (draft.dueAt) setSelectedDate(new Date(draft.dueAt));
    },
    [addTask],
  );

  const handleSaved = useCallback((draft: TaskDraft) => {
    if (draft.dueAt) setSelectedDate(new Date(draft.dueAt));
  }, []);

  const handleSelectDay = useCallback((day: Date) => {
    setQuery("");
    setSelectedDate(day);
  }, []);

  const hasTasks = useCallback(
    (day: Date) => dayHasOpenTasks(tasks, day),
    [tasks],
  );

  useEffect(() => {
    if (!lastResponse) return;

    const dueAt = lastResponse.notification.request.content.data?.dueAt;
    if (typeof dueAt === "string") {
      setQuery("");
      setSelectedDate(new Date(dueAt));
      router.navigate("/");
    }
    void Notifications.clearLastNotificationResponse();
  }, [lastResponse, router]);

  if (!hydrated) {
    return <View className="flex-1 bg-background" />;
  }

  const isToday = isSameDay(selectedDate, new Date());
  const title = isToday ? "Upcoming" : formatDateLabel(selectedDate);

  const showEmptyState = tasks.length === 0 && !composerOpen;

  const showDayEmpty =
    !showEmptyState && !searching && upcoming.length === 0 && !composerOpen;

  return (
    <View
      className="flex-1 bg-background px-5"
      style={{ paddingTop: insets.top + 24 }}
    >
      <Text className="font-logo text-4xl text-foreground">Taskly.</Text>

      <View className="mt-12">
        <SearchBar value={query} onChangeText={setQuery} />
      </View>

      <View className="mt-6">
        <WeekStrip
          selectedDate={selectedDate}
          onSelect={handleSelectDay}
          hasTasks={hasTasks}
        />
      </View>

      {showEmptyState ? (
        <Animated.View className="flex-1" exiting={FadeOut.duration(150)}>
          <EmptyState onAddTask={openComposer} />
        </Animated.View>
      ) : (
        <ScrollView
          className="mt-6 flex-1"
          contentContainerStyle={{ paddingBottom: 24, gap: 24 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {composerOpen ? (
            <Animated.View
              entering={FadeInDown.duration(250)}
              exiting={FadeOutUp.duration(180)}
              layout={LinearTransition.duration(250)}
            >
              <TaskComposer
                onSubmit={handleAdd}
                onClose={closeComposer}
                defaultDate={selectedDate}
              />
            </Animated.View>
          ) : null}

          {searching ? (
            results.length > 0 ? (
              <UpcomingSection
                title={`Results (${results.length})`}
                tasks={results}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onSaved={handleSaved}
                showFullDate
              />
            ) : (
              <View className="items-center py-10">
                <Text className="text-center font-sans text-base text-muted">
                  {`No tasks match "${query.trim()}".`}
                </Text>
              </View>
            )
          ) : (
            <>
              {upcoming.length > 0 ? (
                <UpcomingSection
                  title={title}
                  tasks={upcoming}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onSaved={handleSaved}
                />
              ) : null}

              {showDayEmpty ? (
                <SoftAppear delay={150}>
                  <NoTasks />
                </SoftAppear>
              ) : null}
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}
