"use client";

import { ImagePlus, Plus } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SaveStatus } from "@/components/SaveStatus";
import { StatusBadge } from "@/components/StatusBadge";
import { blankSubmission, useStoredData } from "@/lib/storage";
import type { ContentSubmission, SubmissionStatus, SubmissionType } from "@/lib/types";

const statuses: SubmissionStatus[] = ["new", "drafting", "needs_review", "sent_to_client", "approved", "scheduled", "posted"];
const submissionTypes: SubmissionType[] = ["event", "deal", "market_update", "conference", "general"];
const splitList = (value: string) => value.split(",").map((item) => item.trim()).filter(Boolean);

export default function EventsPage() {
  const [data, setData, saveState] = useStoredData();
  const [editing, setEditing] = useState<ContentSubmission | null>(null);

  function persist(submissions: ContentSubmission[]) {
    const next = { ...data, submissions };
    setData(next);
  }

  function saveSubmission(formData: FormData) {
    const photoFiles = formData.getAll("photoUrls").filter((file) => file instanceof File && file.name);
    const photoUrls = photoFiles.length
      ? photoFiles.map((file) => (file as File).name)
      : splitList(String(formData.get("existingPhotos")));
    const submission: ContentSubmission = {
      id: String(formData.get("id")),
      clientId: String(formData.get("clientId")),
      submissionType: formData.get("submissionType") as SubmissionType,
      title: String(formData.get("title")),
      date: String(formData.get("date")),
      location: String(formData.get("location")),
      notes: String(formData.get("notes")),
      keyTakeaway: String(formData.get("keyTakeaway")),
      peopleToTag: splitList(String(formData.get("peopleToTag"))),
      companiesToTag: splitList(String(formData.get("companiesToTag"))),
      postGoal: String(formData.get("postGoal")),
      photoUrls,
      status: formData.get("status") as SubmissionStatus,
      createdAt: String(formData.get("createdAt"))
    };
    const exists = data.submissions.some((item) => item.id === submission.id);
    persist(exists ? data.submissions.map((item) => (item.id === submission.id ? submission : item)) : [submission, ...data.submissions]);
    setEditing(null);
  }

  return (
    <AppShell>
      <PageHeader
        title="Content Submissions"
        description="Capture the context, people, companies, and photo notes needed to turn real-world CRE activity into LinkedIn content."
        action={
          <button className="btn-primary" onClick={() => setEditing(blankSubmission(data.clients[0]?.id))}>
            <Plus className="h-4 w-4" />
            Add submission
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
            saveSubmission(new FormData(event.currentTarget));
          }}
          className="card mb-6 grid gap-4 p-5 md:grid-cols-2"
        >
          <input type="hidden" name="id" value={editing.id} />
          <input type="hidden" name="createdAt" value={editing.createdAt} />
          <input type="hidden" name="existingPhotos" value={editing.photoUrls.join(", ")} />
          <label className="space-y-1">
            <span className="label">Client</span>
            <select className="field" name="clientId" defaultValue={editing.clientId} required>
              {data.clients.map((client) => (
                <option key={client.id} value={client.id}>{client.name} · {client.company}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="label">Status</span>
            <select className="field" name="status" defaultValue={editing.status}>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="label">Submission type</span>
            <select className="field" name="submissionType" defaultValue={editing.submissionType}>
              {submissionTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="label">Title</span>
            <input className="field" name="title" defaultValue={editing.title} required />
          </label>
          <label className="space-y-1">
            <span className="label">Date</span>
            <input className="field" type="date" name="date" defaultValue={editing.date} required />
          </label>
          <label className="space-y-1">
            <span className="label">Location</span>
            <input className="field" name="location" defaultValue={editing.location} />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="label">Notes</span>
            <textarea className="field min-h-24" name="notes" defaultValue={editing.notes} />
          </label>
          <label className="space-y-1">
            <span className="label">People to tag</span>
            <input className="field" name="peopleToTag" defaultValue={editing.peopleToTag.join(", ")} />
          </label>
          <label className="space-y-1">
            <span className="label">Companies to tag</span>
            <input className="field" name="companiesToTag" defaultValue={editing.companiesToTag.join(", ")} />
          </label>
          <label className="space-y-1">
            <span className="label">Key takeaway</span>
            <textarea className="field min-h-24" name="keyTakeaway" defaultValue={editing.keyTakeaway} />
          </label>
          <label className="space-y-1">
            <span className="label">Post goal</span>
            <textarea className="field min-h-24" name="postGoal" defaultValue={editing.postGoal} />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="label">Photos</span>
            <input className="field" type="file" name="photoUrls" multiple accept="image/*" />
          </label>
          <div className="flex gap-2 md:col-span-2">
            <button className="btn-primary" type="submit">Save submission</button>
            <button className="btn-secondary" type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <section className="grid gap-4">
        {!data.submissions.length && (
          <EmptyState
            icon={ImagePlus}
            title="No content submissions yet"
            description="Once you add a client, capture event notes and photos here."
          />
        )}
        {data.submissions.map((submission) => {
          const client = data.clients.find((item) => item.id === submission.clientId);
          return (
            <article key={submission.id} className="card p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-lg font-bold text-navy-900">{submission.title}</p>
                  <p className="text-sm text-slate-500">{client?.name} · {submission.date} · {submission.location}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={submission.status} />
                  <button className="btn-secondary" onClick={() => setEditing(submission)}>Edit</button>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-700">{submission.keyTakeaway}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[...submission.peopleToTag, ...submission.companiesToTag].map((tag) => (
                  <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{tag}</span>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {(submission.photoUrls.length ? submission.photoUrls : ["Upload photos to attach visual context"]).map((photo) => (
                  <div key={photo} className="flex items-center gap-2 rounded-md border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500">
                    <ImagePlus className="h-4 w-4" />
                    {photo}
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
