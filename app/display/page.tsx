"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import type { DisplayRow, PublicDept } from "@/lib/types";

export default function Display() {
  const [rows, setRows] = useState<DisplayRow[]>([]);
  const [depts, setDepts] = useState<PublicDept[]>([]);
  const [online, setOnline] = useState(true);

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
      <h1 className="mb-6 text-4xl font-black text-amber-400">Now Serving</h1>
      {!online && <p className="mb-4 text-2xl text-yellow-400">Connection lost. Retrying...</p>}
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
              <div className="flex items-baseline justify-between">
                <h2 className="text-3xl font-extrabold">{dep.name}</h2>
                <span className="text-xl font-bold text-amber-400">{dep.counter}</span>
              </div>
              <p className="text-8xl font-black">{serving.length ? serving.map((s) => s.label).join(" ") : "—"}</p>
              <p className="mt-4 text-xl text-slate-300">
                Next: {next.length ? next.map((n) => n.label).join(" · ") : "none"}
              </p>
            </section>
          );
        })}
      </div>
      <p className="mt-8 text-sm text-slate-400">Priority: senior citizens (60+), pregnant women, differently-abled patients</p>
    </main>
  );
}