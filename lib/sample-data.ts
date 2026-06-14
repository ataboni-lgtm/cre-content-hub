import type { AppData, Client, EventSubmission, PostDraft } from "@/lib/types";

export const clients: Client[] = [];

export const events: EventSubmission[] = [];

export const drafts: PostDraft[] = [];

export const sampleData: AppData = {
  clients,
  events,
  drafts
};
