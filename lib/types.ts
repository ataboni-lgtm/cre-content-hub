export type SubmissionStatus =
  | "new"
  | "drafting"
  | "needs_review"
  | "sent_to_client"
  | "approved"
  | "scheduled"
  | "posted";

export type DraftStatus = "draft" | "needs_review" | "approved" | "scheduled" | "posted";
export type Platform = "linkedin";
export type SubmissionType = "event" | "deal" | "market_update" | "conference" | "general";

export type Client = {
  id: string;
  name: string;
  company: string;
  title: string;
  email: string;
  linkedinUrl: string;
  marketLocation: string;
  creNiche: string;
  tonePreference: string;
  writingSamples: string;
  wordsToUse: string[];
  wordsToAvoid: string[];
  preferredHashtags: string[];
  approvalContact: string;
  createdAt: string;
};

export type ContentSubmission = {
  id: string;
  clientId: string;
  submissionType: SubmissionType;
  title: string;
  date: string;
  location: string;
  notes: string;
  keyTakeaway: string;
  peopleToTag: string[];
  companiesToTag: string[];
  postGoal: string;
  photoUrls: string[];
  status: SubmissionStatus;
  createdAt: string;
};

export type PostDraft = {
  id: string;
  submissionId: string;
  clientId: string;
  platform: Platform;
  draftText: string;
  shortVersion: string;
  hashtags: string[];
  photoOrderNotes: string;
  aiNotes: string;
  revisionNotes: string;
  status: DraftStatus;
  scheduledDate?: string;
  createdAt: string;
};

export type AppData = {
  clients: Client[];
  submissions: ContentSubmission[];
  drafts: PostDraft[];
};
