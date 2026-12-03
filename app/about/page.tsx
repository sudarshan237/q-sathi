import Link from "next/link";

export default function About() {
  return (
    <main className="mx-auto max-w-2xl space-y-5 p-6 text-slate-900">
      <Link href="/" className="text-sm underline">← Home</Link>
      <h1 className="text-3xl font-black text-teal-900">About Q-Sathi</h1>
      <p>A smart queue, wayfinding and emergency-alert prototype for government hospital OPDs, designed and built by <b>Sudarshan A Patil</b>.</p>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-extrabold">Built with</h2>
        <p className="text-slate-700">Next.js, TypeScript, Tailwind CSS, Supabase (PostgreSQL + Auth), GitHub and Vercel, all on free plans.</p>
      </section>
      <section className="rounded-2xl border bg-white p-5">
        <h2 className="font-extrabold">Please note</h2>
        <ul className="list-disc space-y-1 pl-5 text-slate-700">
          <li>Demo only. All patients, doctors and departments are fictional.</li>
          <li>Screens refresh every few seconds; this is not instant.</li>
          <li>In a real emergency call 108 or 112 first.</li>
        </ul>
      </section>
      <p className="text-sm text-slate-500">Source code is released under the MIT License. © 2026 Sudarshan A Patil.</p>
    </main>
  );
}