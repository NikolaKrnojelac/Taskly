import { useTaskStore } from "@/store/useTaskStore";
import { useEffect, useState } from "react";

export function useTaskStoreHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() =>
    useTaskStore.persist.hasHydrated(),
  );

  useEffect(() => {
    setHydrated(useTaskStore.persist.hasHydrated());
    return useTaskStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);

  return hydrated;
}
