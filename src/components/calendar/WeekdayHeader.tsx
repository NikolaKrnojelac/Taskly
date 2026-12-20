import { Text, View } from "react-native";

const LABELS = ["M", "T", "W", "T", "F", "S", "S"];

export function WeekdayHeader() {
  return (
    <View className="flex-row">
      {LABELS.map((label, i) => (
        <Text
          key={i}
          className="flex-1 text-center font-sans-semibold text-xs text-muted"
        >
          {label}
        </Text>
      ))}
    </View>
  );
}
