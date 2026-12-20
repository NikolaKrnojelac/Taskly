import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "../ui/PressableScale";

type Props = {
  onPress: () => void;
  open?: boolean;
};

export function FabButton({ onPress, open = false }: Props) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={open ? "Close new task" : "Add new task"}
      className="h-20 w-20 items-center justify-center rounded-full bg-primary"
    >
      <Ionicons
        name="add"
        size={36}
        color="#FFFFFF"
        style={{ transform: [{ rotate: open ? "45deg" : "0deg" }] }}
      />
    </PressableScale>
  );
}
