import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Pressable, TextInput, View } from "react-native";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
};

export const SearchBar = memo(function SearchBar({
  value,
  onChangeText,
}: Props) {
  return (
    <View className="h-12 flex-row items-center rounded-2xl border border-border px-4">
      <Ionicons name="search" size={20} color="#787774" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search tasks..."
        placeholderTextColor="#787774"
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        className="ml-3 flex-1 font-sans text-base text-foreground"
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText("")}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          className="ml-2"
        >
          <Ionicons name="close-circle" size={20} color="#94A3B8" />
        </Pressable>
      ) : null}
    </View>
  );
});
