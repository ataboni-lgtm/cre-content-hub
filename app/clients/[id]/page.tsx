"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useStoredData } from "@/lib/storage";

export default function ClientProfilePage({ params }: { params: { id: string } }) {
  const [data] = useStoredData();
  const client = data.clients.find((item) => item.id === params.id);

  if (!client) {
    return (
      <AppShell>
        <PageHeader title="Client not found" description="This client record is not available in local MVP data." />
      </AppShell>
    );
  }

  const submissions = data.submissions.filter((submission) => submission.clientId === client.id);
  const drafts = data.drafts.filter((draft) => draft.clientId === client.id);

  return (
    <AppShell>
      <PageHeader
        title={client.name}
        description={`${client.title} · ${client.company} · ${client.creNiche}`}
        action={
          <Link className="btn-secondary" href="/clients">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        }
      />

      <section className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="font-semibold text-navy-900">Profile</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="label">Email</dt>
                <dd className="mt-1 text-slate-700">{client.email}</dd>
              </div>
              <div>
                <dt className="label">Market</dt>
                <dd className="mt-1 text-slate-700">{client.marketLocation}</dd>
              </div>
              <div>
                <dt className="label">Approval contact</dt>
                <dd className="mt-1 text-slate-700">{client.approvalContact}</dd>
              </div>
              <div>
                <dt className="label">LinkedIn</dt>
                <dd className="mt-1">
                  <a className="inline-flex items-center gap-1 text-navy-700 hover:underline" href={client.linkedinUrl}>
                    Profile <ExternalLink className="h-3 w-3" />
                  </a>
                </dd>
              </div>
              <div>
                <dt className="label">Tone</dt>
                <dd className="mt-1 text-slate-700">{client.tonePreference}</dd>
              </div>
            </dl>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-navy-900">Voice library</h3>
            <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm text-slate-700">{client.writingSamples}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <TagList title="Use" tags={client.wordsToUse} />
              <TagList title="Avoid" tags={client.wordsToAvoid} />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-navy-900">Submissions</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {submissions.map((submission) => (
                <div key={submission.id} className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-950">{submission.title}</p>
                    <StatusBadge status={submission.status} />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{submission.date} · {submission.location}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="font-semibold text-navy-900">Drafts</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {drafts.map((draft) => (
                <div key={draft.id} className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-950">LinkedIn</p>
                    <StatusBadge status={draft.status} />
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">{draft.draftText}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

function TagList({ title, tags }: { title: string; tags: string[] }) {
  return (
    <div>
      <p className="label">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
