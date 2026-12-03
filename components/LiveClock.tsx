"use client";
import { useEffect, useState } from "react";
import { LANGS, useLang, type Lang } from "@/lib/i18n";

export default function LiveClock({ className = "", lang }: { className?: string; lang?: Lang }) {
  const stored = useLang().lang;
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return <span className={className}>&nbsp;</span>;
  const loc = LANGS.find((l) => l.code === (lang ?? stored))?.speech ?? "en-IN";
  const date = now.toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const time = now.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Kolkata" });
  return <span className={className}>{date} · {time} IST</span>;
}