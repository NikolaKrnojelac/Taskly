import { Image } from "expo-image";
import { Text, View } from "react-native";
import { SoftAppear } from "../ui/SoftAppear";

export function NoTasksProgress() {
  return (
    <View className="flex-1 items-center justify-center pb-8">
      <SoftAppear delay={120}>
        <Image
          source={require("../../../assets/illustrations/slikaProgress.png")}
          contentFit="contain"
          style={{ width: 240, aspectRatio: 4 / 3 }}
        />
      </SoftAppear>

      <SoftAppear className="mt-6">
        <Text className="text-center font-sans text-base leading-6 text-foreground">
          Finished tasks will show up here.
        </Text>
      </SoftAppear>
    </View>
  );
}
