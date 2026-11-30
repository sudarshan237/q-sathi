"use client";
import { useState } from "react";
import Link from "next/link";
import RequireRole from "@/components/RequireRole";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import { compareTokens, istToday } from "@/lib/queue";
import type { Dept, Token } from "@/lib/types";
import SosBanner from "@/components/SosBanner";

const COLS = "id,label,number,patient_name,age,status,priority,priority_reason,department_id";

function Console() {
  const [depts, setDepts] = useState<Dept[]>([]);
  const [deptId, setDeptId] = useState("");
  const [tokens, setTokens] = useState<Token[]>([]);
  const [err, setErr] = useState("");

  const refresh = useLive(async () => {
    const d = await supabase.from("departments").select("id,name,prefix,counter").order("name");
    if (d.data) {
      setDepts(d.data as Dept[]);
      setDeptId((prev) => prev || (d.data[0]?.id ?? ""));
    }
    const t = await supabase.from("queue_tokens").select(COLS)
      .eq("day", istToday())
      .in("status", ["waiting", "called", "in_consultation"])
      .order("created_at");
    if (t.data) setTokens(t.data as Token[]);
  }, 3000);

  async function act(fn: () => PromiseLike<{ error: { message: string } | null }>) {
    setErr("");
    const { error } = await fn();
    if (error) setErr(error.message);
    refresh();
  }

  const move = (id: string, to: string) =>
    act(() => supabase.rpc("move_token", { p_token: id, p_to: to }));

  const mine = tokens.filter((t) => t.department_id === deptId);
  const current = mine.find((t) => t.status === "called" || t.status === "in_consultation");
  const waiting = mine.filter((t) => t.status === "waiting").sort(compareTokens);
  const dept = depts.find((d) => d.id === deptId);

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-emerald-900 px-6 py-4 text-white">
        <div>
          <h1 className="text-xl font-bold">Doctor Console</h1>
          <p className="text-xs text-emerald-200">{dept?.counter}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm underline">Home</Link>
          <select className="rounded-lg border border-emerald-600 bg-emerald-950 px-3 py-2 font-bold"
            value={deptId} onChange={(e) => setDeptId(e.target.value)}>
            {depts.map((d) => (<option key={d.id} value={d.id}>{d.name}</option>))}
          </select>
        </div>
      </header>
      <SosBanner />

      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <section className="rounded-2xl border-2 border-emerald-600 bg-white p-8 text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">Current patient</p>
          {current ? (
            <div className="mt-2">
              <p className="text-6xl font-black">{current.label}</p>
              <p className="mt-2 text-xl font-bold">
                {current.patient_name}{current.age != null && ` (${current.age}y)`}
              </p>
              {current.priority && <p className="mt-1 text-sm font-bold text-purple-800">★ {current.priority_reason}</p>}
              <p className="mt-1 text-sm font-semibold text-slate-600">Status: {current.status}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {current.status === "called" && (
                  <>
                    <button className="rounded-lg bg-emerald-700 px-4 py-2.5 font-bold text-white"
                      onClick={() => move(current.id, "in_consultation")}>Start consultation</button>
                    <button className="rounded-lg bg-amber-500 px-4 py-2.5 font-bold text-slate-950"
                      onClick={() => move(current.id, "no_show")}>Absent</button>
                  </>
                )}
                {current.status === "in_consultation" && (
                  <button className="rounded-lg bg-slate-800 px-4 py-2.5 font-bold text-white"
                    onClick={() => move(current.id, "completed")}>Complete</button>
                )}
              </div>
            </div>
          ) : (
            <>
              <p className="my-8 text-lg text-slate-500">Counter is free.</p>
              <button disabled={waiting.length === 0}
                onClick={() => act(() => supabase.rpc("call_next", { p_dept: deptId }))}
                className="rounded-xl bg-emerald-600 px-8 py-4 text-lg font-extrabold text-white disabled:opacity-40">
                Call next patient ({waiting.length} waiting)
              </button>
            </>
          )}
          {err && <p className="mt-4 text-sm text-red-700">{err}</p>}
        </section>

        <section className="rounded-2xl border bg-white p-6">
          <h2 className="mb-3 text-lg font-extrabold">Waiting queue</h2>
          {waiting.length === 0 && <p className="text-sm text-slate-500">No patients waiting.</p>}
          <div className="space-y-2">
            {waiting.map((t, i) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl border bg-slate-50 p-3">
                <div>
                  <span className="mr-3 font-black text-teal-900">{t.label}</span>
                  <span className="font-bold">{t.patient_name}</span>
                  {t.priority && (
                    <span className="ml-2 rounded bg-purple-100 px-2 py-0.5 text-xs font-bold text-purple-900">PRIORITY</span>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-500">#{i + 1}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <RequireRole roles={["doctor", "nurse", "admin"]}>
      <Console />
    </RequireRole>
  );
}