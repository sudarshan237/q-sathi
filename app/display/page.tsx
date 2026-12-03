"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import LiveClock from "@/components/LiveClock";
import { dname, type Lang } from "@/lib/i18n";
import { tr } from "@/lib/i18nExtra";
import type { DisplayRow, PublicDept } from "@/lib/types";

const ORDER: Lang[] = ["en", "hi", "kn"];

export default function Display() {
  const [rows, setRows] = useState<DisplayRow[]>([]);
  const [depts, setDepts] = useState<PublicDept[]>([]);
  const [online, setOnline] = useState(true);
  const [i, setI] = useState(0);
  const lang = ORDER[i];

  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % ORDER.length), 8000);
    return () => clearInterval(id);
  }, []);

  useLive(async () => {
    const [q, p] = await Promise.all([
      supabase.from("display_queue")
        .select("id,department,counter,label,status,priority,created_at").order("created_at"),
      supabase.from("public_departments").select("id,name,counter").order("name"),
    ]);
    setOnline(!q.error && !p.error);
    if (q.data) setRows(q.data as DisplayRow[]);
    if (p.data) setDepts(p.data as PublicDept[]);
  }, 3000);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <header className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-4xl font-black text-amber-400">{tr(lang, "tvNow")}</h1>
        <LiveClock lang={lang} className="text-xl font-bold text-slate-300" />
      </header>
      {!online && <p className="mb-4 text-2xl text-yellow-400">{tr(lang, "tvLost")}</p>}
      <div className="grid gap-6 md:grid-cols-2">
        {depts.map((dep) => {
          const serving = rows.filter((r) => r.department === dep.name && r.status !== "waiting");
          const next = rows
            .filter((r) => r.department === dep.name && r.status === "waiting")
            .sort((a, b) => Number(b.priority) - Number(a.priority) || a.created_at.localeCompare(b.created_at))
            .slice(0, 4);
          return (
            <section key={dep.id}
              className={`rounded-2xl border-4 p-6 ${serving.length ? "border-emerald-400 bg-emerald-950/60" : "border-slate-800 bg-slate-900"}`}>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-3xl font-extrabold">{dname(lang, dep.name)}</h2>
                <span className="text-xl font-bold text-amber-400">{dep.counter}</span>
              </div>
              <p className="text-8xl font-black">{serving.length ? serving.map((s) => s.label).join(" ") : "—"}</p>
              <p className="mt-4 text-xl text-slate-300">
                {tr(lang, "tvNext")}: {next.length ? next.map((n) => n.label).join(" · ") : tr(lang, "tvNone")}
              </p>
            </section>
          );
        })}
      </div>
      <p className="mt-8 text-sm text-slate-400">{tr(lang, "tvPriority")}</p>
    </main>
  );
}