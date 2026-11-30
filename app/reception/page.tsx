"use client";
import { useState } from "react";
import Link from "next/link";
import RequireRole from "@/components/RequireRole";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import { compareTokens, istToday } from "@/lib/queue";
import { PRIORITY_REASONS, type Dept, type Token } from "@/lib/types";
import SosBanner from "@/components/SosBanner";

const COLS = "id,label,number,patient_name,age,status,priority,priority_reason,department_id";

function Desk() {
  const [depts, setDepts] = useState<Dept[]>([]);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [deptId, setDeptId] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [priority, setPriority] = useState(false);
  const [reason, setReason] = useState<string>(PRIORITY_REASONS[0]);
  const [issued, setIssued] = useState<Token | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useLive(async () => {
    const d = await supabase.from("departments").select("id,name,prefix,counter").order("name");
    if (d.data) {
      setDepts(d.data as Dept[]);
      setDeptId((prev) => prev || (d.data[0]?.id ?? ""));
    }
    const t = await supabase.from("queue_tokens").select(COLS)
      .eq("day", istToday())
      .in("status", ["waiting", "called", "in_consultation", "no_show"])
      .order("created_at");
    if (t.data) setTokens(t.data as Token[]);
  }, 3000);

  async function issue() {
    setErr("");
    setBusy(true);
    const { data, error } = await supabase.rpc("issue_token", {
      p_dept: deptId,
      p_name: name.trim(),
      p_age: age ? Number(age) : null,
      p_priority: priority,
      p_reason: priority ? reason : null,
    });
    setBusy(false);
    if (error) return setErr(error.message);
    setIssued(data as Token);
    setName("");
    setAge("");
    setPriority(false);
    refresh();
  }

  async function move(id: string, to: string) {
    setErr("");
    const { error } = await supabase.rpc("move_token", { p_token: id, p_to: to });
    if (error) setErr(error.message);
    refresh();
  }

  const deptOf = (id: string) => depts.find((x) => x.id === id);
  const active = tokens.filter((t) => t.status !== "no_show").sort(compareTokens);
  const absent = tokens.filter((t) => t.status === "no_show");
  const issuedDept = issued ? deptOf(issued.department_id) : undefined;

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="flex items-center justify-between bg-teal-900 px-6 py-4 text-white print:hidden">
        <h1 className="text-xl font-bold">Reception Desk</h1>
        <div className="flex gap-3 text-sm">
          <Link href="/" className="underline">Home</Link>
          <Link href="/display" target="_blank" className="rounded bg-amber-400 px-3 py-1 font-bold text-slate-950">
            Open TV display
          </Link>
        </div>
      </header>
      <SosBanner />

      {issued && (
        <section className="mx-auto mt-6 max-w-md rounded-xl border-2 border-dashed border-slate-800 bg-white p-6 text-center">
          <p className="text-xs font-bold uppercase text-emerald-700">Government Hospital OPD Slip</p>
          <p className="my-2 text-6xl font-black">{issued.label}</p>
          <p className="font-semibold text-teal-800">{issuedDept?.name}</p>
          <p className="mt-1 rounded bg-slate-100 py-1 text-sm font-bold">{issuedDept?.counter}</p>
          {issued.priority && <p className="mt-2 text-sm font-bold text-purple-800">PRIORITY</p>}
          <p className="mt-2 text-xs text-slate-500">{new Date().toLocaleString("en-IN")}</p>
          <div className="mt-4 flex justify-center gap-2 print:hidden">
            <button onClick={() => window.print()} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white">Print slip</button>
            <button onClick={() => setIssued(null)} className="rounded-lg border px-4 py-2 text-sm">Close</button>
          </div>
        </section>
      )}

      <div className="mx-auto grid max-w-6xl gap-6 p-6 lg:grid-cols-12 print:hidden">
        <section className="h-fit space-y-3 rounded-2xl bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="text-lg font-extrabold">Register patient</h2>
          <input className="w-full rounded-lg border p-3" placeholder="Patient full name"
            value={name} onChange={(e) => setName(e.target.value)} />
          <input className="w-full rounded-lg border p-3" placeholder="Age" type="number" min={0} max={120}
            value={age} onChange={(e) => setAge(e.target.value)} />
          <select className="w-full rounded-lg border bg-white p-3 font-semibold"
            value={deptId} onChange={(e) => setDeptId(e.target.value)}>
            {depts.map((d) => (<option key={d.id} value={d.id}>{d.name} ({d.counter})</option>))}
          </select>
          <div className="space-y-2 rounded-xl border border-purple-200 bg-purple-50 p-3">
            <label className="flex items-center gap-2 font-bold text-purple-950">
              <input type="checkbox" className="h-4 w-4" checked={priority}
                onChange={(e) => setPriority(e.target.checked)} />
              Priority access
            </label>
            {priority && (
              <select className="w-full rounded border bg-white p-2 text-sm"
                value={reason} onChange={(e) => setReason(e.target.value)}>
                {PRIORITY_REASONS.map((r) => (<option key={r}>{r}</option>))}
              </select>
            )}
            <p className="text-xs text-purple-800">Age 60+ gets priority automatically.</p>
          </div>
          <button disabled={busy || !name.trim() || !deptId} onClick={issue}
            className="w-full rounded-xl bg-teal-700 p-3 text-lg font-extrabold text-white disabled:opacity-50">
            {busy ? "Issuing..." : "Generate token"}
          </button>
          {err && <p className="text-sm text-red-700">{err}</p>}
        </section>

        <section className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-extrabold">Live queue ({active.length})</h2>
            {active.length === 0 && <p className="py-8 text-center text-slate-500">No active patients.</p>}
            <div className="divide-y">
              {active.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <span className="mr-3 text-xl font-black text-teal-900">{t.label}</span>
                    <span className="font-bold">{t.patient_name}</span>
                    {t.age != null && <span className="ml-2 text-xs text-slate-500">({t.age}y)</span>}
                    {t.priority && (
                      <span className="ml-2 rounded bg-purple-100 px-2 py-0.5 text-xs font-bold text-purple-900">
                        {t.priority_reason ?? "Priority"}
                      </span>
                    )}
                    <div className="text-xs text-slate-600">{deptOf(t.department_id)?.name}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold">{t.status}</span>
                    {t.status === "waiting" && (
                      <button className="rounded border px-2 py-1 text-sm" onClick={() => move(t.id, "cancelled")}>Cancel</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {absent.length > 0 && (
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-lg font-extrabold">Absent when called</h2>
              {absent.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-2">
                  <span><b>{t.label}</b> {t.patient_name}</span>
                  <button className="rounded border px-2 py-1 text-sm" onClick={() => move(t.id, "waiting")}>Requeue</button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <RequireRole roles={["receptionist", "admin"]}>
      <Desk />
    </RequireRole>
  );
}