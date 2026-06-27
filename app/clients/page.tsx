"use client";

import Link from "next/link";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SaveStatus } from "@/components/SaveStatus";
import { blankClient, useStoredData } from "@/lib/storage";
import type { Client } from "@/lib/types";

const splitList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export default function ClientsPage() {
  const [data, setData, saveState] = useStoredData();
  const [editing, setEditing] = useState<Client | null>(null);

  function persist(clients: Client[]) {
    const next = { ...data, clients };
    setData(next);
  }

  function saveClient(formData: FormData) {
    const client: Client = {
      id: String(formData.get("id")),
      name: String(formData.get("name")),
      company: String(formData.get("company")),
      title: String(formData.get("title")),
      email: String(formData.get("email")),
      linkedinUrl: String(formData.get("linkedinUrl")),
      marketLocation: String(formData.get("marketLocation")),
      creNiche: String(formData.get("creNiche")),
      tonePreference: String(formData.get("tonePreference")),
      writingSamples: String(formData.get("writingSamples")),
      wordsToUse: splitList(String(formData.get("wordsToUse"))),
      wordsToAvoid: splitList(String(formData.get("wordsToAvoid"))),
      preferredHashtags: splitList(String(formData.get("preferredHashtags"))),
      approvalContact: String(formData.get("approvalContact")),
      createdAt: String(formData.get("createdAt"))
    };

    const exists = data.clients.some((item) => item.id === client.id);
    persist(exists ? data.clients.map((item) => (item.id === client.id ? client : item)) : [client, ...data.clients]);
    setEditing(null);
  }

  function deleteClient(id: string) {
    const next = {
      ...data,
      clients: data.clients.filter((client) => client.id !== id),
      submissions: data.submissions.filter((submission) => submission.clientId !== id),
      drafts: data.drafts.filter((draft) => draft.clientId !== id)
    };
    setData(next);
  }

  return (
    <AppShell>
      <PageHeader
        title="Clients"
        description="Manage client voice, company details, LinkedIn preferences, writing samples, and phrase guardrails."
        action={
          <button className="btn-primary" onClick={() => setEditing(blankClient())}>
            <Plus className="h-4 w-4" />
            Add client
          </button>
        }
      />
      <div className="mb-4">
        <SaveStatus {...saveState} />
      </div>

      {editing && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            saveClient(new FormData(event.currentTarget));
          }}
          className="card mb-6 grid gap-4 p-5 md:grid-cols-2"
        >
          <input type="hidden" name="id" value={editing.id} />
          <input type="hidden" name="createdAt" value={editing.createdAt} />
          <label className="space-y-1">
            <span className="label">Name</span>
            <input className="field" name="name" defaultValue={editing.name} required />
          </label>
          <label className="space-y-1">
            <span className="label">Company</span>
            <input className="field" name="company" defaultValue={editing.company} required />
          </label>
          <label className="space-y-1">
            <span className="label">Title</span>
            <input className="field" name="title" defaultValue={editing.title} />
          </label>
          <label className="space-y-1">
            <span className="label">Email</span>
            <input className="field" type="email" name="email" defaultValue={editing.email} required />
          </label>
          <label className="space-y-1">
            <span className="label">LinkedIn URL</span>
            <input className="field" name="linkedinUrl" defaultValue={editing.linkedinUrl} />
          </label>
          <label className="space-y-1">
            <span className="label">Market location</span>
            <input className="field" name="marketLocation" defaultValue={editing.marketLocation} />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="label">CRE niche</span>
            <input className="field" name="creNiche" defaultValue={editing.creNiche} />
          </label>
          <label className="space-y-1">
            <span className="label">Tone preference</span>
            <textarea className="field min-h-24" name="tonePreference" defaultValue={editing.tonePreference} />
          </label>
          <label className="space-y-1">
            <span className="label">Writing samples</span>
            <textarea className="field min-h-24" name="writingSamples" defaultValue={editing.writingSamples} />
          </label>
          <label className="space-y-1">
            <span className="label">Words to use</span>
            <input className="field" name="wordsToUse" defaultValue={editing.wordsToUse.join(", ")} />
          </label>
          <label className="space-y-1">
            <span className="label">Words to avoid</span>
            <input className="field" name="wordsToAvoid" defaultValue={editing.wordsToAvoid.join(", ")} />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="label">Preferred hashtags</span>
            <input className="field" name="preferredHashtags" defaultValue={editing.preferredHashtags.join(", ")} />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="label">Approval contact</span>
            <input className="field" name="approvalContact" defaultValue={editing.approvalContact} />
          </label>
          <div className="flex gap-2 md:col-span-2">
            <button className="btn-primary" type="submit">Save client</button>
            <button className="btn-secondary" type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <section className="grid gap-4 xl:grid-cols-2">
        {!data.clients.length && (
          <div className="xl:col-span-2">
            <EmptyState
              icon={Plus}
              title="No clients yet"
              description="Add your first commercial real estate client to store voice, preferences, and writing samples."
            />
          </div>
        )}
        {data.clients.map((client) => (
          <article key={client.id} className="card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Link href={`/clients/${client.id}`} className="text-lg font-bold text-navy-900 hover:underline">
                  {client.name}
                </Link>
                <p className="text-sm font-medium text-slate-500">{client.title} · {client.company}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-secondary px-3" title="Edit client" onClick={() => setEditing(client)}>
                  <Edit3 className="h-4 w-4" />
                </button>
                <button className="btn-secondary px-3" title="Delete client" onClick={() => deleteClient(client.id)}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600">{client.creNiche}</p>
            <p className="mt-1 text-sm text-slate-500">{client.marketLocation}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {client.preferredHashtags.map((tag) => (
                <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
