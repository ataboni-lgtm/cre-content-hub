import { NextResponse } from "next/server";
import OpenAI from "openai";
import type { Client, ContentSubmission } from "@/lib/types";

type RequestBody = {
  client: Client;
  submission: ContentSubmission;
};

export async function POST(request: Request) {
  const { client, submission } = (await request.json()) as RequestBody;

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ drafts: fallbackDrafts(client, submission) });
  }

  const openai = new OpenAI({
    // Add OPENAI_API_KEY to .env.local. This route runs only on the server.
    apiKey: process.env.OPENAI_API_KEY
  });

  const prompt = `
Create social posts for a commercial real estate professional.

Client:
- Name: ${client.name}
- Company: ${client.company}
- Title: ${client.title}
- Market location: ${client.marketLocation}
- CRE niche: ${client.creNiche}
- Tone: ${client.tonePreference}
- Writing sample: ${client.writingSamples}
- Words to use: ${client.wordsToUse.join(", ")}
- Words to avoid: ${client.wordsToAvoid.join(", ")}
- Preferred hashtags: ${client.preferredHashtags.join(", ")}

Submission:
- Type: ${submission.submissionType}
- Title: ${submission.title}
- Date: ${submission.date}
- Location: ${submission.location}
- Notes: ${submission.notes}
- Key takeaway: ${submission.keyTakeaway}
- People to tag: ${submission.peopleToTag.join(", ")}
- Companies to tag: ${submission.companiesToTag.join(", ")}
- Post goal: ${submission.postGoal}
- Photos: ${submission.photoUrls.join(", ")}

Rules:
- Generate exactly 3 LinkedIn post options.
- Generate 1 shorter version for each option.
- Suggest hashtags and photo order.
- Use the client's tone, writing samples, CRE niche, words to use, words to avoid, and preferred hashtags.
- Do not invent facts, metrics, quotes, names, outcomes, deal terms, or attendees.
- Only use details provided in the submission and client profile.

Return strict JSON with this shape:
{
  "drafts": [
    { "optionLabel": "LinkedIn option 1", "text": "...", "shortVersion": "...", "hashtags": ["#CRE"], "photoOrderNotes": "...", "aiNotes": "..." },
    { "optionLabel": "LinkedIn option 2", "text": "...", "shortVersion": "...", "hashtags": ["#CRE"], "photoOrderNotes": "...", "aiNotes": "..." },
    { "optionLabel": "LinkedIn option 3", "text": "...", "shortVersion": "...", "hashtags": ["#CRE"], "photoOrderNotes": "...", "aiNotes": "..." }
  ]
}
`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "You write polished, human LinkedIn content for commercial real estate professionals. Avoid hype and keep the voice specific, useful, and credible."
      },
      { role: "user", content: prompt }
    ],
    response_format: { type: "json_object" }
  });

  const content = completion.choices[0]?.message.content;
  if (!content) {
    return NextResponse.json({ drafts: fallbackDrafts(client, submission) });
  }

  return NextResponse.json(JSON.parse(content));
}

function fallbackDrafts(client: Client, submission: ContentSubmission) {
  const tags = client.preferredHashtags.length ? client.preferredHashtags : ["#CRE", "#CommercialRealEstate"];
  const photoOrderNotes = submission.photoUrls.length
    ? `Lead with ${submission.photoUrls[0]}, then use supporting photos in the order provided.`
    : "No photos were provided. Add images before scheduling if the post should include a carousel.";
  const aiNotes = "Fallback draft generated only from the client profile and submission details provided.";
  const linkedinBase = `Spent time around ${submission.title} in ${submission.location}, and the conversation kept coming back to one practical point: ${submission.keyTakeaway}\n\nFor ${client.creNiche.toLowerCase()}, that kind of market signal matters because it shapes how teams underwrite, communicate, and execute.\n\nThe useful part is staying close enough to the work to separate broad headlines from what is actually happening locally.`;

  return [
    {
      optionLabel: "LinkedIn option 1",
      text: linkedinBase,
      shortVersion: `${submission.title} takeaway: ${submission.keyTakeaway}`,
      hashtags: tags,
      photoOrderNotes,
      aiNotes
    },
    {
      optionLabel: "LinkedIn option 2",
      text: `${submission.title} was a useful reminder that strong CRE decisions are built on local context, not broad headlines.\n\nMy takeaway: ${submission.keyTakeaway}\n\nThat is exactly where relationships, operating discipline, and patient market knowledge continue to create an edge.`,
      shortVersion: `Strong CRE decisions are still local. My takeaway from ${submission.title}: ${submission.keyTakeaway}`,
      hashtags: tags,
      photoOrderNotes,
      aiNotes
    },
    {
      optionLabel: "LinkedIn option 3",
      text: `A few reflections from ${submission.location} after ${submission.title}:\n\n1. Specific local knowledge is more useful than generic optimism.\n2. The best conversations stay close to execution.\n3. ${submission.keyTakeaway}\n\nThat is the kind of context worth carrying into the next underwriting, leasing, or advisory conversation.`,
      shortVersion: `A practical note from ${submission.location}: ${submission.keyTakeaway}`,
      hashtags: tags,
      photoOrderNotes,
      aiNotes
    }
  ];
}
