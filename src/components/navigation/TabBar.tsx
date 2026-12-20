import { useTaskStore } from "@/store/useTaskStore";
import { Ionicons } from "@expo/vector-icons";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { FabButton } from "./FabButton";

type IconName = ComponentProps<typeof Ionicons>["name"];

const TABS: Record<
  string,
  { active: IconName; inactive: IconName; label: string }
> = {
  index: { active: "home", inactive: "home-outline", label: "Home" },
  progress: {
    active: "bar-chart",
    inactive: "bar-chart-outline",
    label: "Progress",
  },
  calendar: {
    active: "calendar",
    inactive: "calendar-outline",
    label: "Calendar",
  },
};

export function TabBar({
  state,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const composerOpen = useTaskStore((s) => s.composerOpen);
  const editingId = useTaskStore((s) => s.editingId);
  const openComposer = useTaskStore((s) => s.openComposer);

  if (composerOpen || editingId) return null;

  const handleAddPress = () => {
    openComposer();
    if (state.routes[state.index]?.name !== "index") {
      navigation.navigate("index");
    }
  };

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(150)}
      className="flex-row items-center gap-4 bg-background px-5 pt-3"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <View className="h-20 flex-1 flex-row items-center rounded-full border border-inactive bg-background">
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;

          const focused = state.index === index;

          const onPress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: focused }}
              className="h-full flex-1 items-center justify-center active:opacity-60"
            >
              <Ionicons
                name={focused ? tab.active : tab.inactive}
                size={24}
                color={focused ? "#284B63" : "#94A3B8"}
              />
            </Pressable>
          );
        })}
      </View>

      <FabButton onPress={handleAddPress} open={composerOpen} />
    </Animated.View>
  );
}
