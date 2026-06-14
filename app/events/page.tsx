"use client";

import { ImagePlus, Plus } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { SaveStatus } from "@/components/SaveStatus";
import { StatusBadge } from "@/components/StatusBadge";
import { blankEvent, useStoredData } from "@/lib/storage";
import type { EventSubmission, SubmissionStatus } from "@/lib/types";

const statuses: SubmissionStatus[] = ["new", "drafting", "sent for approval", "approved", "posted"];
const splitList = (value: string) => value.split(",").map((item) => item.trim()).filter(Boolean);

export default function EventsPage() {
  const [data, setData, saveState] = useStoredData();
  const [editing, setEditing] = useState<EventSubmission | null>(null);

  function persist(events: EventSubmission[]) {
    const next = { ...data, events };
    setData(next);
  }

  function saveEvent(formData: FormData) {
    const photoFiles = formData.getAll("photos").filter((file) => file instanceof File && file.name);
    const photos = photoFiles.length
      ? photoFiles.map((file) => (file as File).name)
      : splitList(String(formData.get("existingPhotos")));
    const event: EventSubmission = {
      id: String(formData.get("id")),
      clientId: String(formData.get("clientId")),
      eventName: String(formData.get("eventName")),
      eventDate: String(formData.get("eventDate")),
      location: String(formData.get("location")),
      attendees: String(formData.get("attendees")),
      keyTakeaway: String(formData.get("keyTakeaway")),
      tags: splitList(String(formData.get("tags"))),
      photos,
      status: formData.get("status") as SubmissionStatus
    };
    const exists = data.events.some((item) => item.id === event.id);
    persist(exists ? data.events.map((item) => (item.id === event.id ? event : item)) : [event, ...data.events]);
    setEditing(null);
  }

  return (
    <AppShell>
      <PageHeader
        title="Event Submissions"
        description="Capture the context, people, companies, and photo notes needed to turn real-world CRE activity into social content."
        action={
          <button className="btn-primary" onClick={() => setEditing(blankEvent(data.clients[0]?.id))}>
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
            saveEvent(new FormData(event.currentTarget));
          }}
          className="card mb-6 grid gap-4 p-5 md:grid-cols-2"
        >
          <input type="hidden" name="id" value={editing.id} />
          <input type="hidden" name="existingPhotos" value={editing.photos.join(", ")} />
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
            <span className="label">Event name</span>
            <input className="field" name="eventName" defaultValue={editing.eventName} required />
          </label>
          <label className="space-y-1">
            <span className="label">Event date</span>
            <input className="field" type="date" name="eventDate" defaultValue={editing.eventDate} required />
          </label>
          <label className="space-y-1">
            <span className="label">Location</span>
            <input className="field" name="location" defaultValue={editing.location} />
          </label>
          <label className="space-y-1">
            <span className="label">Attendees</span>
            <input className="field" name="attendees" defaultValue={editing.attendees} />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="label">Key takeaway</span>
            <textarea className="field min-h-24" name="keyTakeaway" defaultValue={editing.keyTakeaway} />
          </label>
          <label className="space-y-1">
            <span className="label">People/companies to tag</span>
            <input className="field" name="tags" defaultValue={editing.tags.join(", ")} />
          </label>
          <label className="space-y-1">
            <span className="label">Photos</span>
            <input className="field" type="file" name="photos" multiple accept="image/*" />
          </label>
          <div className="flex gap-2 md:col-span-2">
            <button className="btn-primary" type="submit">Save submission</button>
            <button className="btn-secondary" type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <section className="grid gap-4">
        {!data.events.length && (
          <EmptyState
            icon={ImagePlus}
            title="No event submissions yet"
            description="Once you add a client, capture event notes and photos here."
          />
        )}
        {data.events.map((event) => {
          const client = data.clients.find((item) => item.id === event.clientId);
          return (
            <article key={event.id} className="card p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-lg font-bold text-navy-900">{event.eventName}</p>
                  <p className="text-sm text-slate-500">{client?.name} · {event.eventDate} · {event.location}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={event.status} />
                  <button className="btn-secondary" onClick={() => setEditing(event)}>Edit</button>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-700">{event.keyTakeaway}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{tag}</span>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {(event.photos.length ? event.photos : ["Upload photos to attach visual context"]).map((photo) => (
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
