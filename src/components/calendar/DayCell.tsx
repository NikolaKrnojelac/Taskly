import { formatDateLabel } from "@/utils/date";
import { Pressable, Text, View } from "react-native";

type Props = {
  date: Date;
  inMonth: boolean;
  selected: boolean;
  isToday: boolean;
  marked: boolean;
  compact?: boolean;
  onPress: () => void;
};

export function DayCell({
  date,
  inMonth,
  selected,
  isToday,
  marked,
  compact = false,
  onPress,
}: Props) {
  const textStyle = selected
    ? "font-sans-semibold text-white"
    : marked
      ? "font-sans-semibold text-foreground"
      : inMonth
        ? "font-sans text-foreground"
        : "font-sans text-inactive";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${formatDateLabel(date)} ${marked ? ", has tasks" : ""}`}
      accessibilityState={{ selected }}
      className={`flex-1 items-center justify-center ${compact ? "h-12" : "h-14"}`}
    >
      <View
        className={`h-9 w-9 justify-center items-center rounded-full ${selected ? "bg-primary" : isToday ? "border border-primary" : ""}`}
      >
        <Text className={`text-base ${textStyle}`}>{date.getDate()}</Text>
      </View>
      <View
        className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
          marked ? "bg-primary" : "bg-transparent"
        }`}
      />
    </Pressable>
  );
}
