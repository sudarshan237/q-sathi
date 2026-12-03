"use client";
import { useEffect, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import FloorMap from "@/components/FloorMap";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import { useT } from "@/lib/useT";
import { dname, FLOORS } from "@/lib/i18n";
import { directionsFor, placeName } from "@/lib/i18nExtra";
import { PLACES, type Doctor, type PublicDeptFull } from "@/lib/hospital";

type Item = { key: string; name: string; floor: number; directions: string; doctors: Doctor[] };

export default function Find() {
  const { lang, t } = useT();
  const [depts, setDepts] = useState<PublicDeptFull[]>([]);
  const [docs, setDocs] = useState<Doctor[]>([]);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState("");

  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get("room");
    if (r) setSel(r);
  }, []);

  useLive(async () => {
    const [d, p] = await Promise.all([
      supabase.from("public_departments").select("id,name,counter,floor,room,directions").order("name"),
      supabase.from("public_doctors").select("id,department_id,name,qualification,timing"),
    ]);
    if (d.data) setDepts(d.data as PublicDeptFull[]);
    if (p.data) setDocs(p.data as Doctor[]);
  }, 20000);

  const items: Item[] = [
    ...depts.filter((d) => d.room).map((d) => ({
      key: d.room as string, name: dname(lang, d.name), floor: d.floor,
      directions: directionsFor(lang, d.room as string) || d.directions || "",
      doctors: docs.filter((x) => x.department_id === d.id),
    })),
    ...PLACES.map((p) => ({
      key: p.code, name: placeName(lang, p.code), floor: p.floor,
      directions: directionsFor(lang, p.code), doctors: [] as Doctor[],
    })),
  ];
  const needle = q.trim().toLowerCase();
  const shown = items.filter((i) => i.name.toLowerCase().includes(needle));
  const item = items.find((i) => i.key === sel);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <div className="mx-auto max-w-5xl space-y-5 p-4">
        <h1 className="text-2xl font-black text-teal-900">{t("findTitle")}</h1>
        <div className="flex flex-wrap gap-2">
          <input className="min-w-0 flex-1 rounded-xl border-2 p-3" placeholder={t("searchPh")}
            value={q} onChange={(e) => setQ(e.target.value)} />
          <button onClick={() => setSel("HD")} className="rounded-xl bg-amber-400 px-4 py-3 font-bold text-slate-950">
            😕 {t("lost")}
          </button>
        </div>

        {item && (
          <section className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border bg-white p-5">
              <h2 className="text-xl font-black">{item.name}</h2>
              <p className="font-bold text-teal-800">
                📍 {FLOORS[lang][item.floor]} · {/^\d/.test(item.key) ? t("room") + " " : ""}{item.key}
              </p>
              <p className="text-slate-700">{item.directions}</p>
              {item.doctors.length > 0 && (
                <div>
                  <h3 className="mb-1 text-sm font-bold uppercase text-slate-500">{t("doctors")}</h3>
                  {item.doctors.map((d) => (
                    <div key={d.id} className="mb-2 rounded-lg bg-slate-50 p-2 text-sm">
                      <p className="font-bold">{d.name}</p>
                      <p className="text-slate-600">{d.qualification}</p>
                      <p className="text-slate-600">🕘 {d.timing}</p>
                    </div>
                  ))}
                  <p className="text-xs text-slate-500">{t("fictional")}</p>
                </div>
              )}
            </div>
            <FloorMap floor={item.floor} highlight={item.key} title={FLOORS[lang][item.floor]} note={t("schematic")} />
          </section>
        )}

        {[0, 1, 2].map((f) => {
          const list = shown.filter((i) => i.floor === f);
          if (list.length === 0) return null;
          return (
            <section key={f}>
              <h2 className="mb-2 text-sm font-extrabold uppercase text-slate-500">{FLOORS[lang][f]}</h2>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                {list.map((i) => (
                  <button key={i.key} onClick={() => { setSel(i.key); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    className={`rounded-xl border-2 bg-white p-3 text-left font-bold ${i.key === sel ? "border-teal-600" : "border-slate-200"}`}>
                    {i.name}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}