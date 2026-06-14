import { clsx } from "clsx";

const tone: Record<string, string> = {
  new: "bg-blue-50 text-blue-700 ring-blue-100",
  drafting: "bg-amber-50 text-amber-700 ring-amber-100",
  "sent for approval": "bg-indigo-50 text-indigo-700 ring-indigo-100",
  sent: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  posted: "bg-slate-100 text-slate-700 ring-slate-200",
  draft: "bg-amber-50 text-amber-700 ring-amber-100"
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1",
        tone[status] ?? "bg-slate-100 text-slate-700 ring-slate-200"
      )}
    >
      {status}
    </span>
  );
}
