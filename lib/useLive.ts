"use client";
import { useCallback, useEffect, useRef } from "react";

export function useLive(load: () => Promise<void>, everyMs = 3000) {
  const ref = useRef(load);
  const busy = useRef(false);
  const again = useRef(false);
  useEffect(() => {
    ref.current = load;
  });

  const refresh = useCallback(async () => {
    if (document.hidden) return;
    if (busy.current) {
      again.current = true;
      return;
    }
    busy.current = true;
    try {
      await ref.current();
    } catch {
      /* keep showing the last data */
    } finally {
      busy.current = false;
      if (again.current) {
        again.current = false;
        void refresh();
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), everyMs);
    const wake = () => {
      if (!document.hidden) void refresh();
    };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
    };
  }, [everyMs, refresh]);

  return refresh;
}