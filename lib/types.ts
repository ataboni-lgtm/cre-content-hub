export type SubmissionStatus =
  | "new"
  | "drafting"
  | "sent for approval"
  | "approved"
  | "posted";

export type DraftStatus = "draft" | "sent" | "approved" | "posted";
export type Platform = "LinkedIn" | "X";

export type Client = {
  id: string;
  name: string;
  company: string;
  email: string;
  linkedInUrl: string;
  industryNiche: string;
  tonePreference: string;
  writingSamples: string;
  wordsToUse: string[];
  wordsToAvoid: string[];
  preferredHashtags: string[];
};

export type EventSubmission = {
  id: string;
  clientId: string;
  eventName: string;
  eventDate: string;
  location: string;
  attendees: string;
  keyTakeaway: string;
  tags: string[];
  photos: string[];
  status: SubmissionStatus;
};

export type PostDraft = {
  id: string;
  clientId: string;
  eventId: string;
  platform: Platform;
  draftText: string;
  hashtags: string[];
  photoOrderNotes: string;
  revisionNotes: string;
  status: DraftStatus;
  scheduledDate?: string;
};

export type AppData = {
  clients: Client[];
  events: EventSubmission[];
  drafts: PostDraft[];
};
