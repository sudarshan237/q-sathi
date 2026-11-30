"use client";
import { useEffect, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import FloorMap from "@/components/FloorMap";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";
import { FLOOR_NAMES, PLACES, type Doctor, type PublicDeptFull } from "@/lib/hospital";

type Item = {
  key: string; name: string; floor: number; directions: string; doctors: Doctor[];
};

export default function Find() {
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
      key: d.room as string, name: d.name, floor: d.floor,
      directions: d.directions ?? "Please ask at the Help Desk (Ground floor).",
      doctors: docs.filter((x) => x.department_id === d.id),
    })),
    ...PLACES.map((p) => ({ key: p.code, name: p.name, floor: p.floor, directions: p.directions, doctors: [] as Doctor[] })),
  ];
  const needle = q.trim().toLowerCase();
  const shown = items.filter((i) => i.name.toLowerCase().includes(needle));
  const item = items.find((i) => i.key === sel);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <div className="mx-auto max-w-5xl space-y-5 p-4">
        <h1 className="text-2xl font-black text-teal-900">Find your way</h1>
        <div className="flex flex-wrap gap-2">
          <input className="min-w-0 flex-1 rounded-xl border-2 p-3" placeholder="Search a department or place"
            value={q} onChange={(e) => setQ(e.target.value)} />
          <button onClick={() => setSel("HD")} className="rounded-xl bg-amber-400 px-4 py-3 font-bold text-slate-950">
            😕 I&apos;m lost, take me to the Help Desk
          </button>
        </div>

        {item && (
          <section className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border bg-white p-5">
              <h2 className="text-xl font-black">{item.name}</h2>
              <p className="font-bold text-teal-800">📍 {FLOOR_NAMES[item.floor]} · {item.key.length <= 3 && /^\d/.test(item.key) ? "Room " : ""}{item.key}</p>
              <p className="text-slate-700">{item.directions}</p>
              {item.doctors.length > 0 && (
                <div>
                  <h3 className="mb-1 text-sm font-bold uppercase text-slate-500">Doctors</h3>
                  {item.doctors.map((d) => (
                    <div key={d.id} className="mb-2 rounded-lg bg-slate-50 p-2 text-sm">
                      <p className="font-bold">{d.name}</p>
                      <p className="text-slate-600">{d.qualification}</p>
                      <p className="text-slate-600">🕘 {d.timing}</p>
                    </div>
                  ))}
                  <p className="text-xs text-slate-500">Fictional demo doctors and timings.</p>
                </div>
              )}
            </div>
            <FloorMap floor={item.floor} highlight={item.key} />
          </section>
        )}

        {[0, 1, 2].map((f) => {
          const list = shown.filter((i) => i.floor === f);
          if (list.length === 0) return null;
          return (
            <section key={f}>
              <h2 className="mb-2 text-sm font-extrabold uppercase text-slate-500">{FLOOR_NAMES[f]}</h2>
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