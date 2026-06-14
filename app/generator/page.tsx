"use client";

import { Bot, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { SaveStatus } from "@/components/SaveStatus";
import { draftFromText, useStoredData } from "@/lib/storage";

type GeneratedDraft = {
  platform: "LinkedIn" | "X";
  text: string;
  hashtags: string[];
};

export default function GeneratorPage() {
  const [data, setData, saveState] = useStoredData();
  const [clientId, setClientId] = useState(data.clients[0]?.id ?? "");
  const [eventId, setEventId] = useState(data.events[0]?.id ?? "");
  const [drafts, setDrafts] = useState<GeneratedDraft[]>([]);
  const [loading, setLoading] = useState(false);
  const [generateError, setGenerateError] = useState("");

  const selectedClient = data.clients.find((client) => client.id === clientId);
  const events = useMemo(() => data.events.filter((event) => event.clientId === clientId), [data.events, clientId]);
  const selectedEvent = data.events.find((event) => event.id === eventId) ?? events[0];

  useEffect(() => {
    if (!data.clients.some((client) => client.id === clientId)) {
      const nextClientId = data.clients[0]?.id ?? "";
      const nextEventId = data.events.find((event) => event.clientId === nextClientId)?.id ?? "";
      setClientId(nextClientId);
      setEventId(nextEventId);
      return;
    }

    if (!data.events.some((event) => event.id === eventId && event.clientId === clientId)) {
      setEventId(events[0]?.id ?? "");
    }
  }, [clientId, data.clients, data.events, eventId, events]);

  async function generate() {
    if (!selectedClient || !selectedEvent) return;
    setLoading(true);
    setGenerateError("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client: selectedClient, event: selectedEvent })
      });

      if (!response.ok) {
        throw new Error("Draft generation failed. Check the API route and OpenAI key.");
      }

      const result = (await response.json()) as { drafts: GeneratedDraft[] };
      setDrafts(result.drafts);
    } catch (error) {
      setGenerateError(error instanceof Error ? error.message : "Draft generation failed.");
    } finally {
      setLoading(false);
    }
  }

  function saveDraft(option: GeneratedDraft) {
    if (!selectedClient || !selectedEvent) return;
    const next = {
      ...data,
      drafts: [
        draftFromText(selectedClient.id, selectedEvent.id, option.platform, option.text, option.hashtags),
        ...data.drafts
      ],
      events: data.events.map((event) => event.id === selectedEvent.id ? { ...event, status: "drafting" as const } : event)
    };
    setData(next);
  }

  return (
    <AppShell>
      <PageHeader
        title="AI Draft Generator"
        description="Generate three LinkedIn options, one X post, and hashtag suggestions from client voice data and event notes."
      />
      <div className="mb-4">
        <SaveStatus {...saveState} />
      </div>

      <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="card p-5">
          <div className="space-y-4">
            <label className="space-y-1">
              <span className="label">Client</span>
              <select
                className="field"
                value={clientId}
                onChange={(event) => {
                  const nextClientId = event.target.value;
                  const nextEvent = data.events.find((item) => item.clientId === nextClientId);
                  setClientId(nextClientId);
                  setEventId(nextEvent?.id ?? "");
                }}
              >
                {data.clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="label">Event</span>
              <select className="field" value={eventId} onChange={(event) => setEventId(event.target.value)}>
                {events.map((event) => <option key={event.id} value={event.id}>{event.eventName}</option>)}
              </select>
            </label>
            {selectedClient && selectedEvent && (
              <div className="rounded-md bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-950">{selectedClient.tonePreference}</p>
                <p className="mt-2">{selectedEvent.keyTakeaway}</p>
              </div>
            )}
            <button className="btn-primary w-full" onClick={generate} disabled={loading}>
              <Bot className="h-4 w-4" />
              {loading ? "Generating..." : "Generate drafts"}
            </button>
            {generateError && (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {generateError}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {drafts.map((draft, index) => (
            <article key={`${draft.platform}-${index}`} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="label">{draft.platform} option {draft.platform === "LinkedIn" ? index + 1 : ""}</p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">{draft.text}</p>
                </div>
                <button className="btn-secondary shrink-0" onClick={() => saveDraft(draft)}>
                  <Save className="h-4 w-4" />
                  Save
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {draft.hashtags.map((tag) => (
                  <span key={tag} className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-700">{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
