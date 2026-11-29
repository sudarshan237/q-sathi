"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import { AVG_CONSULT_MINUTES, type DisplayRow, type PublicDept, type Tracked } from "@/lib/types";

export default function Home() {
  const [rows, setRows] = useState<DisplayRow[]>([]);
  const [depts, setDepts] = useState<PublicDept[]>([]);
  const [input, setInput] = useState("");
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Tracked | null>(null);

  async function track(c: string) {
    if (!c) return setResult(null);
    const r = await supabase.rpc("track_token", { p_label: c });
    setResult(((r.data ?? []) as Tracked[])[0] ?? null);
  }

  useLive(async () => {
    const [q, p] = await Promise.all([
      supabase.from("display_queue")
        .select("id,department,counter,label,status,priority,created_at").order("created_at"),
      supabase.from("public_departments").select("id,name,counter").order("name"),
    ]);
    if (q.data) setRows(q.data as DisplayRow[]);
    if (p.data) setDepts(p.data as PublicDept[]);
    await track(code);
  }, 3000);

  function submit() {
    const c = input.trim().toUpperCase();
    setCode(c);
    void track(c);
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-teal-900 px-5 py-4 text-white">
        <h1 className="text-2xl font-extrabold">Q-Sathi — Government Hospital OPD</h1>
        <p className="text-sm text-teal-200">Smart digital queue and patient flow system</p>
      </header>

      <div className="mx-auto max-w-5xl space-y-8 p-5">
        <nav className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[["/reception", "Reception Desk"], ["/doctor", "Doctor Console"],
            ["/display", "Waiting Hall TV"], ["/admin", "Admin Analytics"]].map(([href, label]) => (
            <Link key={href} href={href}
              className="rounded-xl border-2 border-slate-200 bg-white p-4 text-lg font-bold hover:border-teal-600">
              {label}
            </Link>
          ))}
        </nav>

        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="text-xl font-extrabold">Track your token</h2>
          <p className="mb-3 text-sm text-slate-600">Enter the token on your slip (for example G-001)</p>
          <div className="flex max-w-md gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Token e.g. G-001"
              className="w-full rounded-xl border-2 border-slate-300 p-3 text-lg font-bold uppercase" />
            <button onClick={submit} className="rounded-xl bg-teal-700 px-5 font-bold text-white">Check</button>
          </div>
          {code && (
            <div className="mt-4 rounded-xl border bg-slate-100 p-5">
              {result ? (
                <div className="space-y-1">
                  <span className="text-4xl font-black text-teal-900">{result.label}</span>
                  <p className="text-slate-700">{result.department} · {result.counter}</p>
                  <p className="font-bold">Status: {result.status}</p>
                  {result.status === "called" && (
                    <p className="text-xl font-black text-emerald-700">Your turn. Please go to {result.counter}</p>
                  )}
                  {result.status === "waiting" && (
                    <>
                      <p className="text-2xl font-black">{result.ahead} patients ahead of you</p>
                      <p className="text-sm text-slate-600">Approx. wait: ~{result.ahead * AVG_CONSULT_MINUTES} min (estimate)</p>
                    </>
                  )}
                </div>
              ) : (
                <p className="font-medium text-slate-600">No token found for today.</p>
              )}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-xl font-extrabold">Live department status</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {depts.map((dep) => {
              const serving = rows.find((r) => r.department === dep.name && r.status === "called");
              const waiting = rows.filter((r) => r.department === dep.name && r.status === "waiting").length;
              return (
                <div key={dep.id} className="rounded-xl border bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold">{dep.name}</h3>
                      <p className="text-xs text-slate-500">{dep.counter}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">{waiting} waiting</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t pt-3">
                    <span className="text-xs font-bold uppercase text-slate-400">Now serving</span>
                    <span className="text-2xl font-black text-teal-800">{serving ? serving.label : "—"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}