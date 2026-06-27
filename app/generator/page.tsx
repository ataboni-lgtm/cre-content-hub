"use client";

import { Bot, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { SaveStatus } from "@/components/SaveStatus";
import { draftFromText, useStoredData } from "@/lib/storage";

type GeneratedDraft = {
  optionLabel: string;
  text: string;
  shortVersion: string;
  hashtags: string[];
  photoOrderNotes: string;
  aiNotes: string;
};

export default function GeneratorPage() {
  const [data, setData, saveState] = useStoredData();
  const [clientId, setClientId] = useState(data.clients[0]?.id ?? "");
  const [submissionId, setSubmissionId] = useState(data.submissions[0]?.id ?? "");
  const [drafts, setDrafts] = useState<GeneratedDraft[]>([]);
  const [loading, setLoading] = useState(false);
  const [generateError, setGenerateError] = useState("");

  const selectedClient = data.clients.find((client) => client.id === clientId);
  const submissions = useMemo(
    () => data.submissions.filter((submission) => submission.clientId === clientId),
    [data.submissions, clientId]
  );
  const selectedSubmission = data.submissions.find((submission) => submission.id === submissionId) ?? submissions[0];

  useEffect(() => {
    if (!data.clients.some((client) => client.id === clientId)) {
      const nextClientId = data.clients[0]?.id ?? "";
      const nextSubmissionId = data.submissions.find((submission) => submission.clientId === nextClientId)?.id ?? "";
      setClientId(nextClientId);
      setSubmissionId(nextSubmissionId);
      return;
    }

    if (!data.submissions.some((submission) => submission.id === submissionId && submission.clientId === clientId)) {
      setSubmissionId(submissions[0]?.id ?? "");
    }
  }, [clientId, data.clients, data.submissions, submissionId, submissions]);

  async function generate() {
    if (!selectedClient || !selectedSubmission) return;
    setLoading(true);
    setGenerateError("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client: selectedClient, submission: selectedSubmission })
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
    if (!selectedClient || !selectedSubmission) return;
    const next = {
      ...data,
      drafts: [
        draftFromText(
          selectedClient.id,
          selectedSubmission.id,
          option.text,
          option.hashtags,
          option.shortVersion,
          option.photoOrderNotes,
          option.aiNotes
        ),
        ...data.drafts
      ],
      submissions: data.submissions.map((submission) =>
        submission.id === selectedSubmission.id ? { ...submission, status: "drafting" as const } : submission
      )
    };
    setData(next);
  }

  return (
    <AppShell>
      <PageHeader
        title="AI Draft Generator"
        description="Generate three LinkedIn options, a shorter version, hashtags, and photo order guidance from approved client and submission details."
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
                  const nextSubmission = data.submissions.find((item) => item.clientId === nextClientId);
                  setClientId(nextClientId);
                  setSubmissionId(nextSubmission?.id ?? "");
                }}
              >
                {data.clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="label">Submission</span>
              <select className="field" value={submissionId} onChange={(event) => setSubmissionId(event.target.value)}>
                {submissions.map((submission) => <option key={submission.id} value={submission.id}>{submission.title}</option>)}
              </select>
            </label>
            {selectedClient && selectedSubmission && (
              <div className="rounded-md bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-950">{selectedClient.tonePreference}</p>
                <p className="mt-2">{selectedSubmission.keyTakeaway}</p>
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
            <article key={`${draft.optionLabel}-${index}`} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="label">{draft.optionLabel || `LinkedIn option ${index + 1}`}</p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">{draft.text}</p>
                  <p className="mt-4 text-sm font-semibold text-slate-950">Shorter version</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{draft.shortVersion}</p>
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
              <p className="mt-4 text-sm text-slate-600">{draft.photoOrderNotes}</p>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
