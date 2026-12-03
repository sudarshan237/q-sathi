"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import { useT } from "@/lib/useT";
import { dname, FLOORS } from "@/lib/i18n";
import { loadMyTokens, type MyToken } from "@/lib/device";
import { AVG_CONSULT_MINUTES, type DisplayRow, type Tracked } from "@/lib/types";
import type { PublicDeptFull } from "@/lib/hospital";

export default function Home() {
  const { lang, t } = useT();
  const [rows, setRows] = useState<DisplayRow[]>([]);
  const [depts, setDepts] = useState<PublicDeptFull[]>([]);
  const [input, setInput] = useState("");
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Tracked | null>(null);
  const [mine, setMine] = useState<MyToken[]>([]);
  const [hour, setHour] = useState<number | null>(null);

  useEffect(() => {
    setMine(loadMyTokens());
    setHour(Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Kolkata" })));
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
  }, 4000);

  function check(label: string) {
    const c = label.trim().toUpperCase();
    setInput(c);
    setCode(c);
    void track(c);
  }

  const greet = hour === null ? "" : hour < 12 ? t("greet_m") : hour < 17 ? t("greet_a") : t("greet_e");
  const totalWaiting = rows.filter((r) => r.status === "waiting").length;
  const tiles: [string, string, string, string][] = [
    ["/register", "🎟️", "tile_token", "bg-teal-700 text-white"],
    ["/#track", "📍", "tile_track", "bg-amber-400 text-slate-950"],
    ["/find", "🧭", "tile_find", "bg-white text-slate-900 border-2 border-slate-200"],
    ["/display", "📺", "tile_tv", "bg-white text-slate-900 border-2 border-slate-200"],
    ["/sos", "🚨", "tile_sos", "bg-red-600 text-white"],
  ];
  const steps: [string, string, string][] = [
    ["🎟️", "s1t", "s1d"], ["📍", "s2t", "s2d"], ["🧭", "s3t", "s3d"],
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />

      <section className="text-white" style={{ backgroundImage: "linear-gradient(135deg,#115e59,#0f766e 55%,#10b981)" }}>
        <div className="mx-auto max-w-5xl px-5 pb-12 pt-8">
          {greet && <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-bold">👋 {greet}</p>}
          <p className="mt-3 text-xs font-bold uppercase tracking-widest text-teal-200">{t("heroTag")}</p>
          <h1 className="mt-1 text-4xl font-black leading-tight md:text-5xl">{t("h1a")}<br />{t("h1b")}</h1>
          <p className="mt-3 max-w-xl text-teal-50">{t("heroSub")}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/register" className="rounded-2xl bg-amber-400 px-6 py-4 text-lg font-black text-slate-950">{t("heroBtn")}</Link>
            <Link href="/#track" className="rounded-2xl border-2 border-white/60 px-6 py-4 text-lg font-bold">📍 {t("tile_track")}</Link>
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-6 grid max-w-5xl grid-cols-2 gap-3 px-5">
        <div className="rounded-2xl bg-white p-4 text-center shadow">
          <p className="text-3xl font-black text-teal-800">{totalWaiting}</p>
          <p className="text-xs font-bold uppercase text-slate-500">{t("waiting")}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 text-center shadow">
          <p className="text-3xl font-black text-teal-800">{depts.length}</p>
          <p className="text-xs font-bold uppercase text-slate-500">{t("deptWord")}</p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-8 p-5">
        <nav className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {tiles.map(([href, icon, key, style]) => (
            <Link key={href} href={href} className={`rounded-2xl p-4 text-center font-extrabold shadow ${style}`}>
              <span className="block text-3xl">{icon}</span>{t(key)}
            </Link>
          ))}
        </nav>

        <section>
          <h2 className="mb-3 text-xl font-extrabold">{t("how")}</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {steps.map(([icon, ti, de]) => (
              <div key={ti} className="rounded-2xl border bg-white p-4 shadow">
                <p className="text-2xl">{icon}</p>
                <p className="mt-1 font-extrabold text-teal-900">{t(ti)}</p>
                <p className="text-sm text-slate-600">{t(de)}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="track" className="rounded-3xl border bg-white p-5 shadow">
          <h2 className="text-xl font-extrabold">{t("trackTitle")}</h2>
          <p className="mb-3 text-sm text-slate-600">{t("trackHint")}</p>
          {mine.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {mine.map((m) => (
                <button key={m.label} onClick={() => check(m.label)}
                  className="rounded-full bg-teal-50 px-3 py-1 text-sm font-bold text-teal-900">
                  {m.label} · {dname(lang, m.department)}
                </button>
              ))}
            </div>
          )}
          <div className="flex max-w-md gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && check(input)} placeholder={t("trackPh")}
              className="w-full rounded-xl border-2 border-slate-300 p-3 text-lg font-bold uppercase" />
            <button onClick={() => check(input)} className="rounded-xl bg-teal-700 px-5 font-bold text-white">{t("check")}</button>
          </div>
          {code && (
            <div className="mt-4 rounded-2xl border bg-slate-100 p-5">
              {result ? (
                <div className="space-y-1">
                  <span className="text-4xl font-black text-teal-900">{result.label}</span>
                  <p className="text-slate-700">{dname(lang, result.department)} · {result.counter}</p>
                  <p className="font-bold">{t("statusWord")}: {t("st_" + result.status)}</p>
                  {result.status === "called" && (
                    <p className="text-xl font-black text-emerald-700">{t("yourTurn")} {result.counter}</p>
                  )}
                  {result.status === "waiting" && (
                    <>
                      <p className="text-2xl font-black">{result.ahead} {t("ahead")}</p>
                      <p className="text-sm text-slate-600">{t("wait")}: ~{result.ahead * AVG_CONSULT_MINUTES} {t("min")}</p>
                    </>
                  )}
                </div>
              ) : (
                <p className="font-medium text-slate-600">{t("notFound")}</p>
              )}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-xl font-extrabold">{t("live")}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {depts.map((dep) => {
              const serving = rows.find((r) => r.department === dep.name && r.status === "called");
              const waiting = rows.filter((r) => r.department === dep.name && r.status === "waiting").length;
              return (
                <div key={dep.id} className="rounded-2xl border bg-white p-4 shadow">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold">{dname(lang, dep.name)}</h3>
                      <p className="text-xs text-slate-500">{FLOORS[lang][dep.floor]} · {t("room")} {dep.room}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">{waiting} {t("waiting")}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t pt-3">
                    <span className="text-xs font-bold uppercase text-slate-400">{t("nowServing")}</span>
                    <span className="text-2xl font-black text-teal-800">{serving ? serving.label : "—"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-5 text-sm">
          <h2 className="font-extrabold">{t("staffTitle")}</h2>
          <p className="mb-2 text-slate-600">{t("staffNote")}</p>
          <div className="flex flex-wrap gap-3 font-bold text-teal-800 underline">
            <Link href="/reception">{t("st_help")}</Link>
            <Link href="/doctor">{t("st_doc")}</Link>
            <Link href="/admin">{t("st_admin")}</Link>
          </div>
        </section>
      </div>
    </main>
  );
}