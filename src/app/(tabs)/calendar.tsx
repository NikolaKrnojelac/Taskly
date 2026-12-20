import { useTaskStoreHydrated } from "@/hooks/useTaskStoreHydrated";
import { useTaskStore } from "@/store/useTaskStore";
import { getMonthRange, type MonthInfo } from "@/utils/calendar";
import { dayKey, formatLongDate, MONTH_NAMES } from "@/utils/date";
import { getOpenTaskDays, tasksOnDay } from "@/utils/tasks";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import {
    BackHandler,
    FlatList,
    Pressable,
    Text,
    View,
    type ViewToken,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DayTimeline } from "../../components/calendar/DayTimeline";
import { MonthGrid } from "../../components/calendar/MonthGrid";
import { WeekdayHeader } from "../../components/calendar/WeekdayHeader";

const MONTHS_BEFORE = 6;
const MONTHS_AFTER = 18;
const HEADING_HEIGHT = 40;
const ROW_HEIGHT = 56;
const ITEM_HEIGHT = HEADING_HEIGHT + 6 * ROW_HEIGHT + 16;

function TodayButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Go to today"
      className="h-10 items-center justify-center rounded-full border border-primary px-5"
    >
      <Text className="font-sans-medium text-base text-foreground">Today</Text>
    </Pressable>
  );
}

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const hydrated = useTaskStoreHydrated();
  const tasks = useTaskStore((s) => s.tasks);

  const [selected, setSelected] = useState<Date | null>(null);
  const [visibleMonth, setVisibleMonth] = useState<MonthInfo>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const listRef = useRef<FlatList<MonthInfo>>(null);

  const months = useMemo(
    () => getMonthRange(new Date(), MONTHS_BEFORE, MONTHS_AFTER),
    [],
  );
  const openDays = useMemo(() => getOpenTaskDays(tasks), [tasks]);
  const hasTasks = useCallback(
    (day: Date) => openDays.has(dayKey(day)),
    [openDays],
  );
  const dayTasks = useMemo(
    () => (selected ? tasksOnDay(tasks, selected) : []),
    [tasks, selected],
  );

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken<MonthInfo>[] }) => {
      const first = viewableItems[0]?.item;
      if (first) setVisibleMonth({ year: first.year, month: first.month });
    },
  ).current;
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  useFocusEffect(
    useCallback(() => {
      if (!selected) return;
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          setSelected(null);
          return true;
        },
      );
      return () => subscription.remove();
    }, [selected]),
  );

  if (!hydrated) {
    return <View className="flex-1 bg-background" />;
  }

  const currentYear = new Date().getFullYear();
  const monthLabel = (year: number, month: number) =>
    year === currentYear ? MONTH_NAMES[month] : `${MONTH_NAMES[month]} ${year}`;

  const handleSelect = (day: Date) => {
    setVisibleMonth({ year: day.getFullYear(), month: day.getMonth() });
    setSelected(day);
  };

  const handleToday = () => {
    const now = new Date();
    setVisibleMonth({ year: now.getFullYear(), month: now.getMonth() });
    if (selected) setSelected(now);
    else
      listRef.current?.scrollToIndex({ index: MONTHS_BEFORE, animated: true });
  };

  if (selected) {
    return (
      <Animated.View
        className="flex-1 bg-background"
        entering={FadeIn.duration(200)}
        key="day"
        style={{ paddingTop: insets.top + 16 }}
      >
        <View className="flex-row items-center justify-between px-5">
          <Pressable
            onPress={() => setSelected(null)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Back to months"
            className="flex-row items-center"
          >
            <Ionicons name="chevron-back" size={30} color="#284B63" />
            <Text className="font-logo text-3xl text-foreground">
              {monthLabel(selected.getFullYear(), selected.getMonth())}
            </Text>
          </Pressable>
          <TodayButton onPress={handleToday} />
        </View>

        <View className="mt-4 px-5">
          <View className="rounded-2xl border border-border px-2 py-3">
            <WeekdayHeader />
            <MonthGrid
              year={selected.getFullYear()}
              month={selected.getMonth()}
              selectedDate={selected}
              hasTasks={hasTasks}
              onSelect={handleSelect}
              compact
            />
          </View>

          <Text className="mt-5 text-center font-sans-semibold text-base text-foreground">
            {formatLongDate(selected)}
          </Text>
        </View>

        <DayTimeline key={dayKey(selected)} tasks={dayTasks} />
      </Animated.View>
    );
  }

  const found = months.findIndex(
    (m) => m.year === visibleMonth.year && m.month === visibleMonth.month,
  );
  const initialIndex = found >= 0 ? found : MONTHS_BEFORE;

  return (
    <Animated.View
      className="flex-1 bg-background"
      key="months"
      entering={FadeIn.duration(200)}
      style={{ paddingTop: insets.top + 16 }}
    >
      <View className="flex-row items-center justify-between px-5">
        <Text className="font-logo text-3xl text-foreground">
          {monthLabel(visibleMonth.year, visibleMonth.month)}
        </Text>
        <TodayButton onPress={handleToday} />
      </View>

      <View className="mt-4 px-5">
        <WeekdayHeader />
      </View>

      <FlatList
        ref={listRef}
        data={months}
        extraData={{ openDays, visibleMonth }}
        keyExtractor={(item) => `${item.year}-${item.month}`}
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        initialScrollIndex={initialIndex}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isTitleMonth =
            item.year === visibleMonth.year &&
            item.month === visibleMonth.month;

          return (
            <View style={{ height: ITEM_HEIGHT }}>
              <View
                className="items-center justify-center"
                style={{ height: HEADING_HEIGHT }}
              >
                {isTitleMonth ? null : (
                  <Text className="font-sans-semibold text-sm text-muted">
                    {monthLabel(item.year, item.month)}
                  </Text>
                )}
              </View>
              <MonthGrid
                year={item.year}
                month={item.month}
                selectedDate={null}
                hasTasks={hasTasks}
                onSelect={handleSelect}
              />
            </View>
          );
        }}
      />
    </Animated.View>
  );
}
