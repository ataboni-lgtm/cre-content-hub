"use client";

import { KeyRound, Mail, ShieldCheck, UploadCloud } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";

export default function SettingsPage() {
  return (
    <AppShell>
      <PageHeader
        title="Settings"
        description="Configuration checklist for running StayVisible on Vercel Postgres."
      />

      <section className="grid gap-4 lg:grid-cols-4">
        <ChecklistCard
          icon={KeyRound}
          title="Environment keys"
          items={[
            "Add POSTGRES_URL",
            "Set STAYVISIBLE_WORKSPACE_ID",
            "Add OPENAI_API_KEY"
          ]}
        />
        <ChecklistCard
          icon={UploadCloud}
          title="Storage"
          items={[
            "Use table: stayvisible_app_data",
            "Keep tracker data in separate tables",
            "Use a file service later for real photo uploads"
          ]}
        />
        <ChecklistCard
          icon={ShieldCheck}
          title="Auth"
          items={[
            "Add app auth before sharing externally",
            "Add protected route middleware",
            "Scope records by workspace or owner"
          ]}
        />
        <article className="card p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-navy-50 text-navy-800">
            <Mail className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-semibold text-navy-900">Email connection</h3>
          <p className="mt-3 text-sm text-slate-600">
            Reserved for sending approval emails, reading client replies, and keeping draft status in sync.
          </p>
          <button className="btn-secondary mt-4 w-full" disabled title="Coming next">
            <Mail className="h-4 w-4" />
            Connect email
          </button>
        </article>
      </section>

      <div className="card mt-6 p-5">
        <p className="text-sm font-semibold text-navy-900">
          Storage: Vercel Postgres first, local fallback when credentials are missing
        </p>
        <p className="mt-2 text-sm text-slate-600">
          StayVisible stores app data in a dedicated table named stayvisible_app_data.
          That keeps it separate from your CRE conference tracker while using the same database.
        </p>
      </div>
    </AppShell>
  );
}

function ChecklistCard({
  icon: Icon,
  title,
  items
}: {
  icon: LucideIcon;
  title: string;
  items: string[];
}) {
  return (
    <article className="card p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-navy-50 text-navy-800">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-4 font-semibold text-navy-900">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm text-slate-600">
        {items.map((item) => <li key={item}>- {item}</li>)}
      </ul>
    </article>
  );
}
