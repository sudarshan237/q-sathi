"use client";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLive } from "@/lib/useLive";

type Alert = {
  id: string; location: string; note: string | null;
  status: "open" | "acknowledged" | "resolved"; created_at: string;
};

function beep() {
  try {
    const Ctx = window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "square";
    osc.frequency.value = 880;
    gain.gain.value = 0.15;
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    /* audio blocked: the red banner still shows */
  }
}

export default function SosBanner() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [err, setErr] = useState("");
  const prevOpen = useRef(0);

  const refresh = useLive(async () => {
    const { data } = await supabase.from("sos_alerts")
      .select("id,location,note,status,created_at")
      .in("status", ["open", "acknowledged"])
      .order("created_at", { ascending: false })
      .limit(10);
    if (data) setAlerts(data as Alert[]);
  }, 3000);

  useEffect(() => {
    const open = alerts.filter((a) => a.status === "open").length;
    if (open > prevOpen.current) beep();
    prevOpen.current = open;
  }, [alerts]);

  async function act(id: string, status: "acknowledged" | "resolved") {
    setErr("");
    const { error } = await supabase.rpc("update_sos", { p_id: id, p_status: status });
    if (error) setErr(error.message);
    refresh();
  }

  if (alerts.length === 0) return null;

  return (
    <section className="border-b-4 border-red-700 bg-red-600 p-4 text-white print:hidden">
      <h2 className="mb-2 text-lg font-black">🚨 SOS alerts ({alerts.length})</h2>
      {err && <p className="mb-2 text-sm">{err}</p>}
      <div className="space-y-2">
        {alerts.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-800/70 p-3">
            <div>
              <p className="font-bold">
                {a.location}{" "}
                <span className="text-xs font-normal">
                  · {new Date(a.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  {" · "}{a.status}
                </span>
              </p>
              {a.note && <p className="text-sm">{a.note}</p>}
            </div>
            <div className="flex gap-2">
              {a.status === "open" && (
                <button className="rounded bg-white px-3 py-1 text-sm font-bold text-red-700"
                  onClick={() => act(a.id, "acknowledged")}>Acknowledge</button>
              )}
              <button className="rounded border border-white px-3 py-1 text-sm font-bold"
                onClick={() => act(a.id, "resolved")}>Resolved</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}