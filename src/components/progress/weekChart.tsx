import { isSameDay } from "@/utils/date";
import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

const LABELS = ["M", "T", "W", "T", "F", "S", "S"];
const MAX_BAR = 96;

function Bar({
  height,
  active,
  delay,
}: {
  height: number;
  active: boolean;
  delay: number;
}) {
  const animatedHeight = useSharedValue(0);

  useEffect(() => {
    animatedHeight.value = withDelay(
      delay,
      withTiming(height, { duration: 450 }),
    );
  }, [height, delay, animatedHeight]);

  const style = useAnimatedStyle(() => ({ height: animatedHeight.value }));

  return (
    <Animated.View
      style={style}
      className={`w-5 rounded-full ${active ? "bg-primary" : "bg-inactive/30"}`}
    />
  );
}

type Props = {
  days: { day: Date; count: number }[];
};

export function WeekChart({ days }: Props) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const today = new Date();

  return (
    <View className="flex-row">
      {days.map(({ day, count }, i) => {
        const isToday = isSameDay(day, today);
        const height = count === 0 ? 6 : Math.max(12, (count / max) * MAX_BAR);

        return (
          <View key={day.toISOString()} className="flex-1 items-center">
            <View
              className="items-center justify-end"
              style={{ height: MAX_BAR + 20 }}
            >
              {count > 0 ? (
                <Animated.Text
                  entering={FadeIn.delay(i * 50 + 300)}
                  className="mb-1 font-sans-medium text-xs text-foreground"
                >
                  {count}
                </Animated.Text>
              ) : null}
              <Bar height={height} active={count > 0} delay={i * 50} />
            </View>
            <Text
              className={`mt-2 font-sans-semibold text-xs ${
                isToday ? "text-foreground" : "text-muted"
              }`}
            >
              {LABELS[i]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
