"use client";

import { sampleData } from "@/lib/sample-data";
import type { AppData, Client, ContentSubmission, DraftStatus, PostDraft, SubmissionType } from "@/lib/types";
import { useEffect, useState } from "react";

const STORAGE_KEY = "stayvisible-mvp-data-v4";

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
type SaveState = {
  status: "idle" | "saved" | "error";
  message: string;
  savedAt?: string;
};

type RemoteLoadResponse = {
  configured: boolean;
  data: AppData | null;
};

export function loadData(): AppData {
  if (typeof window === "undefined") {
    return clone(sampleData);
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleData));
      return clone(sampleData);
    }

    return JSON.parse(stored) as AppData;
  } catch {
    return clone(sampleData);
  }
}

export function saveData(data: AppData): { ok: true } | { ok: false; error: string } {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Browser storage is unavailable."
    };
  }
}

export function useStoredData() {
  const [data, setData] = useState<AppData>(sampleData);
  const [saveState, setSaveState] = useState<SaveState>({
    status: "idle",
    message: "Checking Vercel Postgres"
  });
  const [useRemoteStorage, setUseRemoteStorage] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadRemoteData() {
      try {
        const response = await fetch("/api/data", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Storage API is unavailable.");
        }

        const result = (await response.json()) as RemoteLoadResponse;
        if (cancelled) return;

        if (result.configured && result.data) {
          setUseRemoteStorage(true);
          setData(result.data);
          setSaveState({
            status: "saved",
            message: "Connected to Vercel Postgres"
          });
          return;
        }

        setUseRemoteStorage(false);
        setData(loadData());
        setSaveState({
          status: "idle",
          message: "Local fallback active"
        });
      } catch (error) {
        if (cancelled) return;

        setUseRemoteStorage(false);
        setData(loadData());
        setSaveState({
          status: "error",
          message: error instanceof Error ? error.message : "Using local fallback"
        });
      }
    }

    loadRemoteData();

    return () => {
      cancelled = true;
    };
  }, []);

  async function saveRemoteData(next: AppData) {
    const response = await fetch("/api/data", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next)
    });

    if (!response.ok) {
      throw new Error("Could not save to Vercel Postgres.");
    }
  }

  function persist(next: AppData) {
    setData(next);

    if (useRemoteStorage) {
      void saveRemoteData(next)
        .then(() => {
          setSaveState({
            status: "saved",
            message: "Saved to Vercel Postgres",
            savedAt: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
          });
        })
        .catch((error) => {
          setSaveState({
            status: "error",
            message: error instanceof Error ? error.message : "Remote save failed."
          });
        });
      return;
    }

    const result = saveData(next);
    if (result.ok) {
      setSaveState({
        status: "saved",
        message: "Saved locally",
        savedAt: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      });
      return;
    }

    setSaveState({
      status: "error",
      message: result.error
    });
  }

  return [data, persist, saveState] as const;
}

export function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function blankClient(): Client {
  return {
    id: makeId("client"),
    name: "",
    company: "",
    title: "",
    email: "",
    linkedinUrl: "",
    marketLocation: "",
    creNiche: "",
    tonePreference: "Professional, clear, and market-aware",
    writingSamples: "",
    wordsToUse: [],
    wordsToAvoid: [],
    preferredHashtags: [],
    approvalContact: "",
    createdAt: new Date().toISOString()
  };
}

export function blankSubmission(clientId = ""): ContentSubmission {
  return {
    id: makeId("submission"),
    clientId,
    submissionType: "event" satisfies SubmissionType,
    title: "",
    date: new Date().toISOString().slice(0, 10),
    location: "",
    notes: "",
    keyTakeaway: "",
    peopleToTag: [],
    companiesToTag: [],
    postGoal: "",
    photoUrls: [],
    status: "new",
    createdAt: new Date().toISOString()
  };
}

export function draftFromText(
  clientId: string,
  submissionId: string,
  text: string,
  hashtags: string[],
  shortVersion: string,
  photoOrderNotes: string,
  aiNotes: string
): PostDraft {
  return {
    id: makeId("draft"),
    clientId,
    submissionId,
    platform: "linkedin",
    draftText: text,
    shortVersion,
    hashtags,
    photoOrderNotes,
    aiNotes,
    revisionNotes: "",
    status: "draft",
    createdAt: new Date().toISOString()
  };
}

export const draftStatuses: DraftStatus[] = ["draft", "needs_review", "approved", "scheduled", "posted"];
