"use client";
import { useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { supabase } from "@/lib/supabase";
import { getDeviceId } from "@/lib/device";
import { useT } from "@/lib/useT";
import { LOCS } from "@/lib/i18nExtra";

export default function Sos() {
  const { lang, t } = useT();
  const [li, setLi] = useState(0);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    setErr("");
    setBusy(true);
    const { error } = await supabase.rpc("raise_sos", {
      p_location: LOCS.en[li], p_note: note.trim() || null, p_device: getDeviceId(),
    });
    setBusy(false);
    if (error) return setErr(error.message);
    setSent(true);
  }

  return (
    <main className="min-h-screen bg-red-50 text-slate-900">
      <SiteHeader />
      <div className="mx-auto max-w-lg space-y-4 p-4">
        <section className="rounded-3xl bg-red-700 p-6 text-white">
          <h1 className="text-3xl font-black">🚨 {t("sosTitle")}</h1>
          <p className="mt-2 font-semibold">{t("sosCall")}</p>
          <div className="mt-3 flex gap-3">
            <a href="tel:108" className="rounded-xl bg-white px-5 py-3 text-xl font-black text-red-700">📞 {t("sosAmb")}</a>
            <a href="tel:112" className="rounded-xl bg-white px-5 py-3 text-xl font-black text-red-700">📞 112</a>
          </div>
        </section>

        {sent ? (
          <section className="rounded-3xl border bg-white p-6 text-center">
            <p className="text-5xl">✅</p>
            <h2 className="mt-2 text-2xl font-black">{t("sosSent")}</h2>
            <p className="mt-2 text-slate-700">{t("sosSentNote")}</p>
            <Link href="/find?room=ER" className="mt-4 inline-block rounded-xl bg-amber-400 px-4 py-3 font-bold">🧭 {t("sosWay")}</Link>
          </section>
        ) : (
          <section className="space-y-3 rounded-3xl border bg-white p-6">
            <h2 className="text-xl font-black">{t("sosAlert")}</h2>
            <label className="block text-sm font-bold">{t("sosWhere")}</label>
            <select className="w-full rounded-xl border-2 bg-white p-3" value={li} onChange={(e) => setLi(Number(e.target.value))}>
              {LOCS[lang].map((l, i) => (<option key={i} value={i}>{l}</option>))}
            </select>
            <label className="block text-sm font-bold">{t("sosWhat")}</label>
            <textarea className="w-full rounded-xl border-2 p-3" rows={3} maxLength={140}
              placeholder={t("sosNotePh")} value={note} onChange={(e) => setNote(e.target.value)} />
            <button disabled={busy} onClick={send}
              className="w-full rounded-2xl bg-red-600 p-5 text-2xl font-black text-white disabled:opacity-50">
              {busy ? t("sosSending") : t("sosSend")}
            </button>
            {err && <p className="text-sm font-semibold text-red-700">{err}</p>}
          </section>
        )}
        <p className="text-xs text-slate-600">{t("sosDisc")}</p>
      </div>
    </main>
  );
}