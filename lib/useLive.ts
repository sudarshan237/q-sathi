"use client";
import { useCallback, useEffect, useRef } from "react";

export function useLive(load: () => Promise<void>, everyMs = 3000) {
  const ref = useRef(load);
  useEffect(() => {
    ref.current = load;
  });
  const refresh = useCallback(() => {
    void ref.current();
  }, []);
  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, everyMs);
    return () => clearInterval(timer);
  }, [everyMs, refresh]);
  return refresh;
}