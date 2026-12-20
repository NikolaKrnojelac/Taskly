import { useTaskStore } from "@/store/useTaskStore";
import { useEffect } from "react";
import { BackHandler } from "react-native";

export function EditorBackHandler() {
  const editorOpen = useTaskStore(
    (s) => s.composerOpen || s.editingId !== null,
  );

  useEffect(() => {
    if (!editorOpen) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        const { closeComposer, stopEditing } = useTaskStore.getState();
        closeComposer();
        stopEditing();
        return true;
      },
    );
    return () => subscription.remove();
  }, [editorOpen]);

  return null;
}
