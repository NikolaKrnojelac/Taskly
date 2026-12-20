import { Image } from "expo-image";
import { Text, View } from "react-native";

export function NoTasks() {
  return (
    <View className="flex-1 items-center justify-center pb-8">
      <Image
        source={require("../../../assets/illustrations/slika1.png")}
        contentFit="contain"
        style={{ width: 240, aspectRatio: 4 / 3 }}
      />

      <Text className="mt-6 text-center font-sans text-base leading-6 text-foreground">
        Nothing planned for this day.
      </Text>
    </View>
  );
}
