"use client";
import { useEffect, useState } from "react";
import { LANGS, useLang } from "@/lib/i18n";

export default function Listen({ text }: { text: string }) {
  const { lang, t } = useLang();
  const [ok, setOk] = useState(false);
  const speech = LANGS.find((l) => l.code === lang)?.speech ?? "en-IN";

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const base = speech.split("-")[0];
    const check = () =>
      setOk(window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith(base)));
    check();
    window.speechSynthesis.addEventListener("voiceschanged", check);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", check);
  }, [speech]);

  if (!ok) return null;
  return (
    <button
      onClick={() => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = speech;
        u.rate = 0.9;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }}
      className="rounded-xl border bg-white px-4 py-3 font-bold"
    >
      🔊 {t("listen")}
    </button>
  );
}