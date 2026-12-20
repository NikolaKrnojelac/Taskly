import type { ReactNode } from "react";
import Animated, { FadeInUp, FadeOut } from "react-native-reanimated";

type Props = {
  children: ReactNode;
  delay?: number; 
  className?: string;
};


export function SoftAppear({ children, delay = 0, className }: Props) {
  return (
    <Animated.View
      entering={FadeInUp.delay(delay).duration(500)}
      exiting={FadeOut.duration(150)}
      className={className}
    >
      {children}
    </Animated.View>
  );
}
