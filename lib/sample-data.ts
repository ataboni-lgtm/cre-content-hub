import type { AppData, Client, ContentSubmission, PostDraft } from "@/lib/types";

export const clients: Client[] = [];

export const submissions: ContentSubmission[] = [];

export const drafts: PostDraft[] = [];

export const sampleData: AppData = {
  clients,
  submissions,
  drafts
};
