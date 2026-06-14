"use client";

import { CheckCircle2, Send, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SaveStatus } from "@/components/SaveStatus";
import { StatusBadge } from "@/components/StatusBadge";
import { draftStatuses, useStoredData } from "@/lib/storage";
import type { DraftStatus } from "@/lib/types";

export default function ApprovalsPage() {
  const [data, setData, saveState] = useStoredData();

  function updateDraft(id: string, updates: { draftText?: string; status?: DraftStatus; revisionNotes?: string }) {
    const next = {
      ...data,
      drafts: data.drafts.map((draft) => (draft.id === id ? { ...draft, ...updates } : draft))
    };
    setData(next);
  }

  return (
    <AppShell>
      <PageHeader
        title="Approval Queue"
        description="Edit saved drafts, add revision notes, and move posts through sent, approved, and posted states."
      />
      <div className="mb-4">
        <SaveStatus {...saveState} />
      </div>

      <section className="grid gap-4">
        {!data.drafts.length && (
          <EmptyState
            icon={CheckCircle2}
            title="No drafts awaiting review"
            description="Generated and saved drafts will appear here for editing and approval."
          />
        )}
        {data.drafts.map((draft) => {
          const client = data.clients.find((item) => item.id === draft.clientId);
          const event = data.events.find((item) => item.id === draft.eventId);
          return (
            <article key={draft.id} className="card p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="font-bold text-navy-900">{client?.name} · {draft.platform}</p>
                  <p className="text-sm text-slate-500">{event?.eventName}</p>
                </div>
                <StatusBadge status={draft.status} />
              </div>
              <textarea
                className="field mt-4 min-h-36"
                value={draft.draftText}
                onChange={(event) => updateDraft(draft.id, { draftText: event.target.value })}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {draft.hashtags.map((tag) => (
                  <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{tag}</span>
                ))}
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
                <input
                  className="field"
                  placeholder="Revision notes"
                  value={draft.revisionNotes}
                  onChange={(event) => updateDraft(draft.id, { revisionNotes: event.target.value })}
                />
                <select
                  className="field md:w-44"
                  value={draft.status}
                  onChange={(event) => updateDraft(draft.id, { status: event.target.value as DraftStatus })}
                >
                  {draftStatuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn-secondary" onClick={() => updateDraft(draft.id, { status: "sent" })}>
                  <Send className="h-4 w-4" />
                  Mark sent
                </button>
                <button className="btn-secondary" onClick={() => updateDraft(draft.id, { status: "approved" })}>
                  <CheckCircle2 className="h-4 w-4" />
                  Approve
                </button>
                <button className="btn-secondary" onClick={() => updateDraft(draft.id, { status: "posted" })}>
                  <UploadCloud className="h-4 w-4" />
                  Mark posted
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
