import { NextResponse } from "next/server";
import OpenAI from "openai";
import type { Client, EventSubmission } from "@/lib/types";

type RequestBody = {
  client: Client;
  event: EventSubmission;
};

export async function POST(request: Request) {
  const { client, event } = (await request.json()) as RequestBody;

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ drafts: fallbackDrafts(client, event) });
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
- Niche: ${client.industryNiche}
- Tone: ${client.tonePreference}
- Writing sample: ${client.writingSamples}
- Words to use: ${client.wordsToUse.join(", ")}
- Words to avoid: ${client.wordsToAvoid.join(", ")}
- Preferred hashtags: ${client.preferredHashtags.join(", ")}

Event:
- Name: ${event.eventName}
- Date: ${event.eventDate}
- Location: ${event.location}
- Attendees: ${event.attendees}
- Key takeaway: ${event.keyTakeaway}
- People/companies to tag: ${event.tags.join(", ")}

Return strict JSON with this shape:
{
  "drafts": [
    { "platform": "LinkedIn", "text": "...", "hashtags": ["#CRE"] },
    { "platform": "LinkedIn", "text": "...", "hashtags": ["#CRE"] },
    { "platform": "LinkedIn", "text": "...", "hashtags": ["#CRE"] },
    { "platform": "X", "text": "...", "hashtags": ["#CRE"] }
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
    return NextResponse.json({ drafts: fallbackDrafts(client, event) });
  }

  return NextResponse.json(JSON.parse(content));
}

function fallbackDrafts(client: Client, event: EventSubmission) {
  const tags = client.preferredHashtags.length ? client.preferredHashtags : ["#CRE", "#CommercialRealEstate"];
  const linkedinBase = `Spent time at ${event.eventName} in ${event.location}, and the conversation kept coming back to one practical point: ${event.keyTakeaway}\n\nFor ${client.industryNiche.toLowerCase()}, that kind of market signal matters because it shapes how teams underwrite, communicate, and execute.\n\nAppreciated the chance to compare notes with ${event.attendees.toLowerCase()}.`;

  return [
    {
      platform: "LinkedIn",
      text: linkedinBase,
      hashtags: tags
    },
    {
      platform: "LinkedIn",
      text: `${event.eventName} was a useful reminder that strong CRE decisions are built on local context, not broad headlines.\n\nMy takeaway: ${event.keyTakeaway}\n\nThat is exactly where relationships, operating discipline, and patient market knowledge continue to create an edge.`,
      hashtags: tags
    },
    {
      platform: "LinkedIn",
      text: `A few reflections from ${event.location} after ${event.eventName}:\n\n1. The market is still rewarding discipline.\n2. Specific local knowledge is more valuable than generic optimism.\n3. ${event.keyTakeaway}\n\nGrateful for the conversations and the chance to keep learning from people active in the market every day.`,
      hashtags: tags
    },
    {
      platform: "X",
      text: `${event.eventName} takeaway: ${event.keyTakeaway} In CRE, the best decisions still come from local context, disciplined assumptions, and clear execution.`,
      hashtags: tags.slice(0, 2)
    }
  ];
}
