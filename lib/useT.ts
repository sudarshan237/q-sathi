"use client";
import { useCallback } from "react";
import { useLang } from "@/lib/i18n";
import { EXTRA } from "@/lib/i18nExtra";

export function useT() {
  const { lang, setLang, t } = useLang();
  const tt = useCallback((k: string) => EXTRA[lang][k] ?? EXTRA.en[k] ?? t(k), [lang, t]);
  return { lang, setLang, t: tt };
}