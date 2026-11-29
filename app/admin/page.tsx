"use client";
import { useState } from "react";
import Link from "next/link";
import RequireRole from "@/components/RequireRole";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import type { AdminStats } from "@/lib/types";

function Dashboard() {
  const [s, setS] = useState<AdminStats | null>(null);
  const [err, setErr] = useState("");

  useLive(async () => {
    const { data, error } = await supabase.rpc("admin_stats");
    if (error) setErr(error.message);
    else {
      setErr("");
      setS(data as AdminStats);
    }
  }, 5000);

  const cards: [string, number | string][] = s
    ? [
        ["Tokens issued today", s.issued], ["Waiting now", s.waiting],
        ["With doctor now", s.active], ["Completed", s.completed],
        ["Absent (no-show)", s.no_show], ["Cancelled", s.cancelled],
        ["Priority completed", s.priority_served],
        ["Avg wait to first call (min)", s.avg_wait_min ?? "—"],
      ]
    : [];

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="flex items-center justify-between bg-indigo-950 px-6 py-4 text-white">
        <h1 className="text-xl font-bold">Admin: today&apos;s patient flow</h1>
        <Link href="/" className="text-sm underline">Home</Link>
      </header>
      <div className="mx-auto max-w-5xl space-y-6 p-6">
        {err && <p className="text-red-700">{err}</p>}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map(([label, value]) => (
            <div key={label} className="rounded-xl border bg-white p-4">
              <div className="text-3xl font-black">{value}</div>
              <div className="text-xs font-bold uppercase text-slate-500">{label}</div>
            </div>
          ))}
        </section>
        {s && (
          <section className="rounded-2xl border bg-white p-6">
            <h2 className="mb-4 text-lg font-extrabold">Department load</h2>
            <div className="space-y-4">
              {s.departments.map((dep) => {
                const pct = s.issued > 0 ? Math.round((dep.total / s.issued) * 100) : 0;
                return (
                  <div key={dep.name}>
                    <div className="mb-1 flex justify-between text-sm font-bold">
                      <span>{dep.name}</span>
                      <span>{dep.waiting} waiting / {dep.total} total ({pct}%)</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <RequireRole roles={["admin"]}>
      <Dashboard />
    </RequireRole>
  );
}