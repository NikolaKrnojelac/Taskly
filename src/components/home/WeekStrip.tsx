import { formatDateLabel, getWeekDays, isSameDay } from "@/utils/date";
import { memo, useMemo } from "react";
import { Pressable, Text, View } from "react-native";

const LABELS = ["M", "T", "W", "T", "F", "S", "S"];

type Props = {
  selectedDate: Date;
  onSelect: (date: Date) => void;
  hasTasks: (day: Date) => boolean;
};

export const WeekStrip = memo(function WeekStrip({
  selectedDate,
  onSelect,
  hasTasks,
}: Props) {
  const days = useMemo(() => getWeekDays(new Date()), []);

  return (
    <View className="flex-row rounded-2xl border border-border px-2 py-3">
      {days.map((day, i) => {
        const selected = isSameDay(day, selectedDate);
        const marked = hasTasks(day);

        return (
          <Pressable
            key={day.toISOString()}
            onPress={() => onSelect(day)}
            accessibilityRole="button"
            accessibilityLabel={`${formatDateLabel(day)}${marked ? ", has tasks" : ""}`}
            accessibilityState={{ selected }}
            className="flex-1 items-center gap-2"
          >
            <Text className="font-sans-semibold text-xs text-muted">
              {LABELS[i]}
            </Text>
            <View
              className={`h-10 w-10 items-center justify-center rounded-full ${
                selected ? "bg-primary" : ""
              }`}
            >
              <Text
                className={`font-sans-medium text-base ${
                  selected ? "text-white" : "text-foreground"
                }`}
              >
                {day.getDate()}
              </Text>
            </View>
            <View
              className={`h-1.5 w-1.5 rounded-full ${
                marked ? "bg-primary" : "bg-transparent"
              }`}
            />
          </Pressable>
        );
      })}
    </View>
  );
});
