"use client";

import { sampleData } from "@/lib/sample-data";
import type { AppData, Client, DraftStatus, EventSubmission, PostDraft } from "@/lib/types";
import { useEffect, useState } from "react";

const STORAGE_KEY = "cre-content-hub-data-v2";

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
type SaveState = {
  status: "idle" | "saved" | "error";
  message: string;
  savedAt?: string;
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
    message: "Local save mode active"
  });

  useEffect(() => {
    setData(loadData());
  }, []);

  function persist(next: AppData) {
    setData(next);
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
    email: "",
    linkedInUrl: "",
    industryNiche: "",
    tonePreference: "Professional, clear, and market-aware",
    writingSamples: "",
    wordsToUse: [],
    wordsToAvoid: [],
    preferredHashtags: []
  };
}

export function blankEvent(clientId = ""): EventSubmission {
  return {
    id: makeId("event"),
    clientId,
    eventName: "",
    eventDate: new Date().toISOString().slice(0, 10),
    location: "",
    attendees: "",
    keyTakeaway: "",
    tags: [],
    photos: [],
    status: "new"
  };
}

export function draftFromText(
  clientId: string,
  eventId: string,
  platform: "LinkedIn" | "X",
  text: string,
  hashtags: string[]
): PostDraft {
  return {
    id: makeId("draft"),
    clientId,
    eventId,
    platform,
    draftText: text,
    hashtags,
    photoOrderNotes: "",
    revisionNotes: "",
    status: "draft"
  };
}

export const draftStatuses: DraftStatus[] = ["draft", "sent", "approved", "posted"];
