"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";

export type Role = "receptionist" | "doctor" | "nurse" | "admin";
type State = "loading" | "out" | "denied" | "ok";

export default function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const [state, setState] = useState<State>("loading");
  const [tick, setTick] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [who, setWho] = useState("");
  const key = roles.join(",");

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      if (!data.session) {
        setState("out");
        return;
      }
      setWho(data.session.user.email ?? "");
      const m = await supabase.from("memberships").select("role");
      if (!alive) return;
      const allowed = key.split(",");
      const mine = (m.data ?? []).map((r) => r.role as string);
      setState(mine.some((r) => allowed.includes(r)) ? "ok" : "denied");
    })();
    return () => {
      alive = false;
    };
  }, [tick, key]);

  async function login(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMsg(error.message);
    else setTick((t) => t + 1);
  }

  async function logout() {
    await supabase.auth.signOut();
    setState("loading");
    setTick((t) => t + 1);
  }

  if (state === "loading") return <main className="p-8 text-slate-700">Loading...</main>;

  if (state === "out")
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-slate-900">
        <form onSubmit={login} className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-6 shadow">
          <h1 className="text-2xl font-bold text-teal-900">Staff sign in</h1>
          <input className="w-full rounded-lg border p-3" type="email" placeholder="Email"
            value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="w-full rounded-lg border p-3" type="password" placeholder="Password"
            value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="w-full rounded-lg bg-teal-700 p-3 font-bold text-white">Sign in</button>
          {msg && <p className="text-sm text-red-700">{msg}</p>}
        </form>
      </main>
    );

  if (state === "denied")
    return (
      <main className="p-8 text-slate-900">
        <p className="text-xl font-bold">Access denied for {who}.</p>
        <p className="mb-4">Your account does not have the role this page needs.</p>
        <button className="rounded border px-3 py-2" onClick={logout}>Sign out</button>
      </main>
    );

  return (
    <>
      <div className="flex items-center justify-between bg-slate-900 px-4 py-1.5 text-xs text-slate-200 print:hidden">
        <span>Signed in: {who}</span>
        <button className="underline" onClick={logout}>Sign out</button>
      </div>
      {children}
    </>
  );
}