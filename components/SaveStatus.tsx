"use client";

import { CheckCircle2, CircleAlert } from "lucide-react";

export function SaveStatus({
  status,
  message,
  savedAt
}: {
  status: "idle" | "saved" | "error";
  message: string;
  savedAt?: string;
}) {
  const isError = status === "error";

  return (
    <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
      {isError ? (
        <CircleAlert className="h-4 w-4 text-red-600" />
      ) : (
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      )}
      <span>{message}</span>
      {savedAt && <span className="text-slate-400">{savedAt}</span>}
    </div>
  );
}
