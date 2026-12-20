import { getMonthWeeks } from "@/utils/calendar";
import { isSameDay } from "@/utils/date";
import { useMemo } from "react";
import { View } from "react-native";
import { DayCell } from "./DayCell";

type Props = {
  year: number;
  month: number;
  selectedDate: Date | null;
  hasTasks: (day: Date) => boolean;
  onSelect: (day: Date) => void;
  compact?: boolean;
};

export function MonthGrid({
  year,
  month,
  selectedDate,
  hasTasks,
  onSelect,
  compact = false,
}: Props) {
  const weeks = useMemo(() => getMonthWeeks(year, month), [year, month]);
  const today = new Date();

  return (
    <View>
      {weeks.map((week) => (
        <View key={week[0].date.toISOString()} className="flex-row">
          {week.map(({ date, inMonth }) => (
            <DayCell
              key={date.toISOString()}
              date={date}
              inMonth={inMonth}
              selected={selectedDate !== null && isSameDay(date, selectedDate)}
              isToday={isSameDay(date, today)}
              marked={hasTasks(date)}
              compact={compact}
              onPress={() => onSelect(date)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
