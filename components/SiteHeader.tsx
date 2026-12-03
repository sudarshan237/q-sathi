"use client";
import Link from "next/link";
import LiveClock from "@/components/LiveClock";
import { LANGS, useLang, type Lang } from "@/lib/i18n";

export default function SiteHeader() {
  const { lang, setLang, t } = useLang();
  const link = "rounded-full px-3 py-1.5 hover:bg-slate-100";
  return (
    <header className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur print:hidden">
      <div className="bg-slate-900 px-4 py-1 text-center text-[11px] font-semibold text-slate-200">
        <LiveClock />
      </div>
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.svg" alt="Q-Sathi logo" className="h-9 w-9" />
          <span className="text-xl font-black text-teal-900">Q-Sathi</span>
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-1 text-sm font-bold text-slate-700">
          <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as Lang)}
            className="rounded-full border bg-white px-2 py-1.5">
            {LANGS.map((l) => (<option key={l.code} value={l.code}>{l.label}</option>))}
          </select>
          <Link href="/register" className={link}>{t("nav_get")}</Link>
          <Link href="/find" className={link}>{t("nav_find")}</Link>
          <Link href="/display" className={link}>{t("nav_tv")}</Link>
          <Link href="/sos" className="rounded-full bg-red-600 px-3 py-1.5 text-white">{t("nav_sos")}</Link>
        </nav>
      </div>
    </header>
  );
}