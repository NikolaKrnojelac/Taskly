import { useTaskStore } from "@/store/useTaskStore";
import { useEffect } from "react";

export function useReleaseEditing(id: string, editing: boolean) {
  useEffect(() => {
    if (!editing) return;
    return () => {
      const { editingId, stopEditing } = useTaskStore.getState();

      if (editingId === id) stopEditing();
    };
  }, [id, editing]);
}
