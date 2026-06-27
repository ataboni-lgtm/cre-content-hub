"use client";

import { CalendarDays } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SaveStatus } from "@/components/SaveStatus";
import { StatusBadge } from "@/components/StatusBadge";
import { useStoredData } from "@/lib/storage";

export default function CalendarPage() {
  const [data, setData, saveState] = useStoredData();

  function scheduleDraft(id: string, scheduledDate: string) {
    const next = {
      ...data,
      drafts: data.drafts.map((draft) =>
        draft.id === id ? { ...draft, scheduledDate, status: scheduledDate ? ("scheduled" as const) : draft.status } : draft
      )
    };
    setData(next);
  }

  const byDate = [...data.drafts].sort((a, b) => (a.scheduledDate ?? "").localeCompare(b.scheduledDate ?? ""));

  return (
    <AppShell>
      <PageHeader
        title="Content Calendar"
        description="Plan scheduled and posted content by date across clients and platforms."
      />
      <div className="mb-4">
        <SaveStatus {...saveState} />
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        {!byDate.length && (
          <div className="lg:col-span-2">
            <EmptyState
              icon={CalendarDays}
              title="No content scheduled"
              description="Saved drafts with scheduled dates will populate this calendar."
            />
          </div>
        )}
        {byDate.map((draft) => {
          const client = data.clients.find((item) => item.id === draft.clientId);
          const submission = data.submissions.find((item) => item.id === draft.submissionId);
          return (
            <article key={draft.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                    <CalendarDays className="h-4 w-4" />
                    {draft.scheduledDate || "Unscheduled"}
                  </div>
                  <p className="mt-2 font-bold text-slate-950">{client?.company}</p>
                  <p className="text-sm text-slate-500">{submission?.title} · LinkedIn</p>
                </div>
                <StatusBadge status={draft.status} />
              </div>
              <p className="mt-4 line-clamp-3 text-sm text-slate-700">{draft.draftText}</p>
              <label className="mt-4 block space-y-1">
                <span className="label">Scheduled date</span>
                <input
                  className="field"
                  type="date"
                  value={draft.scheduledDate ?? ""}
                  onChange={(event) => scheduleDraft(draft.id, event.target.value)}
                />
              </label>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
