import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";
import { SoftAppear } from "../ui/SoftAppear";

type Props = {
  onAddTask: () => void;
};

export function EmptyState({ onAddTask }: Props) {
  return (
    <View className="flex-1 items-center justify-center pb-8">
      <SoftAppear delay={120}>
        <Image
          source={require("../../../assets/illustrations/slika1.png")}
          contentFit="contain"
          transition={300}
          style={{ width: 240, aspectRatio: 4 / 3 }}
        />
      </SoftAppear>

      <SoftAppear delay={270} className="mt-6">
        <Text className=" text-center font-sans text-base leading-6 text-foreground">
          No tasks or upcoming events yet.{"\n"}Start with one thing you'd like
          to do.
        </Text>
      </SoftAppear>

      <SoftAppear className="mt-6" delay={420}>
        <Pressable
          onPress={onAddTask}
          accessibilityRole="button"
          className="mt-6 flex-row items-center gap-2 rounded-2xl bg-primary px-8 py-4 active:opacity-80"
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
          <Text className="font-sans-semibold text-base text-white">
            Add your first task
          </Text>
        </Pressable>
      </SoftAppear>
    </View>
  );
}
