"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LiveClock from "@/components/LiveClock";
import { supabase } from "@/lib/supabase";

export type Role = "receptionist" | "doctor" | "nurse" | "admin";
type State = "loading" | "out" | "denied" | "ok";

const PAGES: { href: string; label: string; icon: string; roles: Role[]; bar: string }[] = [
  { href: "/reception", label: "Help Desk", icon: "🧾", roles: ["receptionist", "admin"], bar: "bg-teal-800" },
  { href: "/doctor", label: "Doctor", icon: "🩺", roles: ["doctor", "nurse", "admin"], bar: "bg-emerald-800" },
  { href: "/admin", label: "Admin", icon: "📊", roles: ["admin"], bar: "bg-indigo-900" },
];

export default function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const [state, setState] = useState<State>("loading");
  const [tick, setTick] = useState(0);
  const [mine, setMine] = useState<string[]>([]);
  const [who, setWho] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const path = usePathname();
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
      const r = (m.data ?? []).map((x) => x.role as string);
      setMine(r);
      setState(r.some((x) => key.split(",").includes(x)) ? "ok" : "denied");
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
    window.location.reload();
  }

  const allowed = PAGES.filter((p) => p.roles.some((r) => mine.includes(r)));
  const current = PAGES.find((p) => p.href === path);

  const bar = (
    <div className={`${current?.bar ?? "bg-slate-900"} px-3 py-2 text-white print:hidden`}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col text-sm font-bold">
          <span>{current?.icon ?? "🔒"} {current?.label ?? "Staff"} <span className="text-xs font-normal opacity-80">· {who}</span></span>
          <LiveClock className="text-[11px] font-normal opacity-90" />
        </div>
        <nav className="flex max-w-full items-center gap-1 overflow-x-auto text-xs font-bold">
          {allowed.map((p) => (
            <Link key={p.href} href={p.href}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 ${p.href === path ? "bg-white text-slate-900" : "bg-white/15"}`}>
              {p.icon} {p.label}
            </Link>
          ))}
          <Link href="/display" className="whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5">📺 TV</Link>
          <Link href="/" className="whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5">🏠 Home</Link>
          <button onClick={logout} className="whitespace-nowrap rounded-full bg-amber-400 px-3 py-1.5 text-slate-950">Sign out</button>
        </nav>
      </div>
    </div>
  );

  if (state === "loading") return <main className="p-8 text-slate-700">Loading...</main>;

  if (state === "out")
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-slate-900">
        <form onSubmit={login} className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-6 shadow">
          <h1 className="text-2xl font-bold text-teal-900">Staff sign in</h1>
          <p className="text-sm text-slate-600">For hospital staff only. Patients do not need to sign in.</p>
          <input className="w-full rounded-lg border p-3" type="email" placeholder="Email"
            value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="w-full rounded-lg border p-3" type="password" placeholder="Password"
            value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="w-full rounded-lg bg-teal-700 p-3 font-bold text-white">Sign in</button>
          {msg && <p className="text-sm text-red-700">{msg}</p>}
          <Link href="/" className="block text-center text-sm underline">← Back to home</Link>
        </form>
      </main>
    );

  if (state === "denied")
    return (
      <>
        {bar}
        <main className="mx-auto max-w-md p-8 text-slate-900">
          <p className="text-xl font-bold">Access denied for {who}.</p>
          <p className="text-slate-600">This account does not have the role this page needs. Use Sign out above to sign in with another account.</p>
        </main>
      </>
    );

  return (
    <>
      {bar}
      {children}
    </>
  );
}