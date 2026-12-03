"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [["/", "🏠", "Home"], ["/register", "🎟️", "Token"], ["/find", "🧭", "Find"], ["/sos", "🚨", "SOS"]];
const PUBLIC = ["/", "/register", "/find", "/sos", "/about"];

export default function SiteChrome() {
  const path = usePathname();
  if (path === "/display") return null;
  return (
    <>
      <footer className="px-4 py-6 text-center text-xs text-slate-500 print:hidden">
        Built by <b className="text-slate-700">Sudarshan A Patil</b> · Demo with synthetic data ·{" "}
        <Link href="/about" className="underline">About</Link>
      </footer>
      {PUBLIC.includes(path) && (
        <>
          <div className="h-20 md:hidden print:hidden" />
          <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t bg-white md:hidden print:hidden">
            {TABS.map(([href, icon, label]) => (
              <Link key={href} href={href}
                className={`flex flex-col items-center py-2 text-xs font-bold ${
                  href === "/sos" ? "text-red-600" : path === href ? "text-teal-700" : "text-slate-500"}`}>
                <span className="text-xl">{icon}</span>{label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </>
  );
}