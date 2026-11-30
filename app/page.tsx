"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import { loadMyTokens, type MyToken } from "@/lib/device";
import { AVG_CONSULT_MINUTES, type DisplayRow, type Tracked } from "@/lib/types";
import { FLOOR_NAMES, type PublicDeptFull } from "@/lib/hospital";

export default function Home() {
  const [rows, setRows] = useState<DisplayRow[]>([]);
  const [depts, setDepts] = useState<PublicDeptFull[]>([]);
  const [input, setInput] = useState("");
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Tracked | null>(null);
  const [mine, setMine] = useState<MyToken[]>([]);

  useEffect(() => {
    setMine(loadMyTokens());
  }, []);

  async function track(c: string) {
    if (!c) return setResult(null);
    const r = await supabase.rpc("track_token", { p_label: c });
    setResult(((r.data ?? []) as Tracked[])[0] ?? null);
  }

  useLive(async () => {
    const [q, p] = await Promise.all([
      supabase.from("display_queue")
        .select("id,department,counter,label,status,priority,created_at").order("created_at"),
      supabase.from("public_departments").select("id,name,counter,floor,room,directions").order("name"),
    ]);
    if (q.data) setRows(q.data as DisplayRow[]);
    if (p.data) setDepts(p.data as PublicDeptFull[]);
    await track(code);
  }, 3000);

  function check(label: string) {
    const c = label.trim().toUpperCase();
    setInput(c);
    setCode(c);
    void track(c);
  }

  const tiles: [string, string, string, string][] = [
    ["/register", "🎟️", "Get a token", "bg-teal-700 text-white"],
    ["/#track", "📍", "Track my turn", "bg-amber-400 text-slate-950"],
    ["/find", "🧭", "Find my way", "bg-white text-slate-900 border-2 border-slate-200"],
    ["/display", "📺", "Waiting hall TV", "bg-white text-slate-900 border-2 border-slate-200"],
    ["/sos", "🚨", "Emergency SOS", "bg-red-600 text-white"],
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />

      <section className="text-white" style={{ backgroundImage: "linear-gradient(135deg,#115e59,#0f766e 55%,#10b981)" }}>
        <div className="mx-auto max-w-5xl px-5 py-10">
          <p className="text-sm font-bold uppercase tracking-widest text-teal-200">Government Hospital OPD</p>
          <h1 className="mt-2 text-4xl font-black leading-tight md:text-5xl">Skip the crowd.<br />Get your token on your phone.</h1>
          <p className="mt-3 max-w-xl text-teal-100">Register, watch your turn live and find the right room. No phone? Our Help Desk will register you.</p>
          <Link href="/register" className="mt-5 inline-block rounded-2xl bg-amber-400 px-6 py-4 text-lg font-black text-slate-950">Get my token →</Link>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-8 p-5">
        <nav className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {tiles.map(([href, icon, label, style]) => (
            <Link key={href} href={href} className={`rounded-2xl p-4 text-center font-extrabold shadow ${style}`}>
              <span className="block text-3xl">{icon}</span>{label}
            </Link>
          ))}
        </nav>

        <section id="track" className="rounded-3xl border bg-white p-5 shadow">
          <h2 className="text-xl font-extrabold">Track your token</h2>
          <p className="mb-3 text-sm text-slate-600">Enter the token on your slip (for example G-001)</p>
          {mine.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {mine.map((t) => (
                <button key={t.label} onClick={() => check(t.label)}
                  className="rounded-full bg-teal-50 px-3 py-1 text-sm font-bold text-teal-900">
                  {t.label} · {t.department}
                </button>
              ))}
            </div>
          )}
          <div className="flex max-w-md gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && check(input)} placeholder="Token e.g. G-001"
              className="w-full rounded-xl border-2 border-slate-300 p-3 text-lg font-bold uppercase" />
            <button onClick={() => check(input)} className="rounded-xl bg-teal-700 px-5 font-bold text-white">Check</button>
          </div>
          {code && (
            <div className="mt-4 rounded-2xl border bg-slate-100 p-5">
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
                <div key={dep.id} className="rounded-2xl border bg-white p-4 shadow">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold">{dep.name}</h3>
                      <p className="text-xs text-slate-500">{FLOOR_NAMES[dep.floor]} · Room {dep.room}</p>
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

        <section className="rounded-2xl border bg-white p-5 text-sm">
          <h2 className="font-extrabold">Hospital staff</h2>
          <p className="mb-2 text-slate-600">These pages need a staff sign-in.</p>
          <div className="flex flex-wrap gap-3 font-bold text-teal-800 underline">
            <Link href="/reception">Help Desk / Reception</Link>
            <Link href="/doctor">Doctor console</Link>
            <Link href="/admin">Admin</Link>
          </div>
        </section>
      </div>
    </main>
  );
}