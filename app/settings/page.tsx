"use client";

import { KeyRound, Mail, ShieldCheck, UploadCloud } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const isSupabaseConfigured = Boolean(supabase);

  return (
    <AppShell>
      <PageHeader
        title="Settings"
        description="Configuration checklist for moving the MVP from local browser data to Supabase-backed production."
      />

      <section className="grid gap-4 lg:grid-cols-4">
        <ChecklistCard
          icon={KeyRound}
          title="Environment keys"
          items={[
            "Add NEXT_PUBLIC_SUPABASE_URL",
            "Add NEXT_PUBLIC_SUPABASE_ANON_KEY",
            "Add OPENAI_API_KEY"
          ]}
        />
        <ChecklistCard
          icon={UploadCloud}
          title="Storage"
          items={[
            "Create Supabase bucket: event-photos",
            "Restrict access by authenticated user",
            "Replace local photo filenames with upload URLs"
          ]}
        />
        <ChecklistCard
          icon={ShieldCheck}
          title="Auth"
          items={[
            "Enable Supabase email auth",
            "Add protected route middleware",
            "Scope client records by owner_id"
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
          Supabase status: {isSupabaseConfigured ? "configured" : "waiting for credentials"}
        </p>
        <p className="mt-2 text-sm text-slate-600">
          The current MVP stores records in browser local storage so you can test workflows immediately.
          The database schema and seed files are included in the supabase folder.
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
