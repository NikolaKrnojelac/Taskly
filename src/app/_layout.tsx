import { useTaskStoreHydrated } from "@/hooks/useTaskStoreHydrated";
import { setupNotifications, syncReminders } from "@/services/notifications";
import { useTaskStore } from "@/store/useTaskStore";
import { Fredoka_700Bold } from "@expo-google-fonts/fredoka";
import {
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
} from "@expo-google-fonts/geist";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { EditorBackHandler } from "../components/system/editorBackHandler";
import "./global.css";

SplashScreen.preventAutoHideAsync();

const SCREEN_OPTIONS = { headerShown: false } as const;

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Fredoka_700Bold,
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
  });
  const hydrated = useTaskStoreHydrated();

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  useEffect(() => {
    if (!hydrated) return;
    const run = async () => {
      await setupNotifications();
      await syncReminders(useTaskStore.getState().tasks);
    };
    void run();
  }, [hydrated]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <EditorBackHandler />
      <Stack screenOptions={SCREEN_OPTIONS} />
    </GestureHandlerRootView>
  );
}
