"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-5xl">⚠️</p>
      <h1 className="text-2xl font-black">Something went wrong</h1>
      <p className="text-slate-600">Your data is safe. Please try again. In an emergency call 108 or 112.</p>
      <button onClick={reset} className="rounded-xl bg-teal-700 px-5 py-3 font-bold text-white">Try again</button>
    </main>
  );
}