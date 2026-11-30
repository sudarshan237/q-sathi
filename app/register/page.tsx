"use client";
import { useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import EmergencySigns from "@/components/EmergencySigns";
import Listen from "@/components/Listen";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import { getDeviceId, saveMyToken } from "@/lib/device";
import { istToday } from "@/lib/queue";
import { AVG_CONSULT_MINUTES } from "@/lib/types";
import { dname, FLOORS, useLang } from "@/lib/i18n";
import type { Issued, PublicDeptFull } from "@/lib/hospital";

export default function Register() {
  const { lang, t } = useLang();
  const [depts, setDepts] = useState<PublicDeptFull[]>([]);
  const [deptId, setDeptId] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [issued, setIssued] = useState<Issued | null>(null);
  const [printedAt, setPrintedAt] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useLive(async () => {
    const d = await supabase.from("public_departments")
      .select("id,name,counter,floor,room,directions").order("name");
    if (d.data) {
      setDepts(d.data as PublicDeptFull[]);
      setDeptId((prev) => prev || (d.data[0]?.id ?? ""));
    }
  }, 15000);

  const dept = depts.find((x) => x.id === deptId);

  async function submit() {
    setErr("");
    setBusy(true);
    const { data, error } = await supabase.rpc("self_register", {
      p_dept: deptId, p_name: name.trim(), p_age: Number(age), p_device: getDeviceId(),
    });
    setBusy(false);
    if (error) return setErr(error.message);
    const r = data as Issued;
    setIssued(r);
    setPrintedAt(new Date().toLocaleString("en-IN"));
    saveMyToken({ label: r.label, department: r.department, counter: r.counter,
      floor: r.floor, room: r.room, day: istToday() });
    setName("");
    setAge("");
  }

  const spoken = issued
    ? `${t("slipTitle")}. ${issued.label.replace("-", " ")}. ${dname(lang, issued.department)}. ` +
      `${FLOORS[lang][issued.floor]}, ${t("room")} ${issued.room}. ${issued.ahead} ${t("ahead")}.`
    : "";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <div className="mx-auto max-w-lg space-y-5 p-4">
        {issued ? (
          <>
            <section className="rounded-3xl border-2 border-dashed border-slate-800 bg-white p-6 text-center">
              <p className="text-xs font-bold uppercase text-emerald-700">{t("slipTitle")}</p>
              <p className="my-2 text-7xl font-black text-teal-900">{issued.label}</p>
              <p className="text-lg font-bold">{dname(lang, issued.department)}</p>
              <p className="mt-1 rounded-lg bg-slate-100 py-1 text-sm font-bold">
                {FLOORS[lang][issued.floor]} · {t("room")} {issued.room} · {issued.counter}
              </p>
              {issued.priority && <p className="mt-2 text-sm font-bold text-purple-800">{t("priority")}</p>}
              <p className="mt-2 text-sm text-slate-600">
                {issued.ahead} {t("ahead")} · {t("wait")}: ~{issued.ahead * AVG_CONSULT_MINUTES} {t("min")}
              </p>
              <p className="mt-1 text-xs text-slate-500">{printedAt}</p>
            </section>
            <div className="flex flex-wrap gap-2 print:hidden">
              <Listen text={spoken} />
              <button onClick={() => window.print()}
                className="rounded-xl bg-slate-900 px-4 py-3 font-bold text-white">🖨️ {t("print")}</button>
              <Link href={`/find?room=${issued.room}`}
                className="rounded-xl bg-amber-400 px-4 py-3 font-bold text-slate-950">🧭 {t("showWay")}</Link>
              <Link href="/#track" className="rounded-xl border bg-white px-4 py-3 font-bold">📍 {t("track")}</Link>
              <button onClick={() => setIssued(null)}
                className="rounded-xl border bg-white px-4 py-3 font-bold">{t("another")}</button>
            </div>
          </>
        ) : (
          <>
            <EmergencySigns />
            <section className="space-y-3 rounded-3xl border bg-white p-6 shadow">
              <h1 className="text-2xl font-black text-teal-900">{t("getToken")}</h1>
              <p className="text-sm text-slate-600">{t("regHint")}</p>
              <input className="w-full rounded-xl border-2 p-3 text-lg" placeholder={t("fullName")}
                aria-label={t("fullName")} value={name} onChange={(e) => setName(e.target.value)} />
              <input className="w-full rounded-xl border-2 p-3 text-lg" placeholder={t("age")}
                aria-label={t("age")} type="number" min={0} max={120} value={age}
                onChange={(e) => setAge(e.target.value)} />
              <select className="w-full rounded-xl border-2 bg-white p-3 text-lg font-semibold"
                value={deptId} onChange={(e) => setDeptId(e.target.value)}>
                {depts.map((d) => (<option key={d.id} value={d.id}>{dname(lang, d.name)}</option>))}
              </select>
              {dept && (
                <p className="rounded-xl bg-teal-50 p-3 text-sm font-semibold text-teal-900">
                  📍 {FLOORS[lang][dept.floor]} · {t("room")} {dept.room}
                </p>
              )}
              <button disabled={busy || !name.trim() || age === "" || !deptId} onClick={submit}
                className="w-full rounded-2xl bg-teal-700 p-4 text-xl font-extrabold text-white disabled:opacity-50">
                {busy ? t("getting") : t("getMy")}
              </button>
              {err && <p className="text-sm font-semibold text-red-700">{err}</p>}
              <p className="text-xs text-slate-500">{t("noPhone")}</p>
            </section>
          </>
        )}
      </div>
    </main>
  );
}