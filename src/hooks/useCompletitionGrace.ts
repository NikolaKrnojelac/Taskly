import { useCallback, useEffect, useRef, useState } from "react";

export function useCompletionGrace(delayMs = 1000) {
  const [lingering, setLingering] = useState<string[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const release = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setLingering((prev) => prev.filter((x) => x !== id));
  }, []);

  const keep = useCallback(
    (id: string) => {
      const existing = timers.current.get(id);
      if (existing) clearTimeout(existing);

      setLingering((prev) => (prev.includes(id) ? prev : [...prev, id]));
      timers.current.set(
        id,
        setTimeout(() => {
          timers.current.delete(id);
          setLingering((prev) => prev.filter((x) => x !== id));
        }, delayMs),
      );
    },
    [delayMs],
  );

  useEffect(() => {
    const active = timers.current;
    return () => active.forEach((timer) => clearTimeout(timer));
  }, []);

  return { lingering, keep, release };
}
