"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <section className="w-full max-w-xl rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <span className="flex h-11 w-11 items-center justify-center rounded-md bg-red-50 text-red-700">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-navy-900">Something blocked the dashboard</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          The app loaded, but a runtime error stopped this screen from rendering. Try reloading the
          page. If it keeps happening, this message will help narrow it down.
        </p>
        <p className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
          {error.message || "Unknown runtime error"}
        </p>
        <button className="btn-primary mt-5" onClick={reset}>
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
      </section>
    </main>
  );
}
