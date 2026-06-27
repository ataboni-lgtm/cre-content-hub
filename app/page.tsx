"use client";

import Link from "next/link";
import { CalendarCheck, CheckCircle2, ClipboardList, FileText, Plus, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { useStoredData } from "@/lib/storage";

export default function DashboardPage() {
  const [data] = useStoredData();
  const activeDrafts = data.drafts.filter((draft) => draft.status !== "posted");
  const approvalCount = data.drafts.filter((draft) => draft.status === "needs_review").length;
  const postedCount = data.drafts.filter((draft) => draft.status === "posted").length;

  return (
    <AppShell>
      <PageHeader
        title="Dashboard"
        description="A single operating view for client submissions, AI drafts, approvals, and scheduled CRE content."
        action={
          <Link className="btn-primary" href="/events">
            <Plus className="h-4 w-4" />
            New submission
          </Link>
        }
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Clients" value={data.clients.length} icon={Users} />
        <StatCard label="Submissions" value={data.submissions.length} icon={ClipboardList} />
        <StatCard label="Active drafts" value={activeDrafts.length} icon={FileText} />
        <StatCard label="Awaiting approval" value={approvalCount} icon={CheckCircle2} />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="card overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="font-semibold text-navy-900">Recent submissions</h3>
          </div>
          {data.submissions.length ? (
            <div className="divide-y divide-slate-100">
              {data.submissions.map((submission) => {
              const client = data.clients.find((item) => item.id === submission.clientId);
              return (
                <div key={submission.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_auto]">
                  <div>
                    <p className="font-semibold text-slate-950">{submission.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {client?.name} at {submission.location} on {submission.date}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">{submission.keyTakeaway}</p>
                  </div>
                  <StatusBadge status={submission.status} />
                </div>
              );
              })}
            </div>
          ) : (
            <div className="p-5">
              <EmptyState
                icon={ClipboardList}
                title="No submissions yet"
                description="Add your first client and event submission to start drafting content."
              />
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-navy-900">Calendar snapshot</h3>
            <CalendarCheck className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-4 space-y-3">
            {data.drafts.filter((draft) => draft.scheduledDate).length ? (
              data.drafts
                .filter((draft) => draft.scheduledDate)
                .map((draft) => {
                const client = data.clients.find((item) => item.id === draft.clientId);
                return (
                  <div key={draft.id} className="rounded-md border border-slate-200 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-950">{draft.scheduledDate}</p>
                      <StatusBadge status={draft.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {client?.company} · {draft.platform}
                    </p>
                  </div>
                );
                })
            ) : (
              <p className="rounded-md border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                Scheduled content will appear here after you save drafts.
              </p>
            )}
            <p className="text-sm font-medium text-slate-500">{postedCount} posts marked posted</p>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
