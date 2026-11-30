"use client";
import Link from "next/link";
import { SIGNS, useLang } from "@/lib/i18n";

export default function EmergencySigns() {
  const { lang, t } = useLang();
  return (
    <section className="rounded-3xl border-2 border-red-600 bg-red-50 p-5">
      <h2 className="text-lg font-black text-red-800">🚨 {t("emTitle")}</h2>
      <ul className="mt-2 grid list-disc gap-x-6 pl-5 text-sm font-semibold text-red-900 sm:grid-cols-2">
        {SIGNS[lang].map((s) => (<li key={s}>{s}</li>))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/find?room=ER" className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white">🧭 {t("emBtn")}</Link>
        <a href="tel:108" className="rounded-xl border-2 border-red-700 bg-white px-4 py-2 font-bold text-red-800">📞 {t("emCall")}</a>
      </div>
      <p className="mt-2 text-xs text-red-900">{t("emNote")}</p>
    </section>
  );
}