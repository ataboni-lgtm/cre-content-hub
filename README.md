# StayVisible

StayVisible is an MVP SaaS dashboard for commercial real estate professionals and their content teams. It captures client voice, event photos, notes, and submission context, then generates grounded LinkedIn draft options for review and scheduling.

## What is included

- Next.js App Router with TypeScript
- Tailwind CSS SaaS-style dashboard UI
- Dashboard, Clients, Client Profile, Content Submissions, AI Generator, Approvals, Calendar, and Settings
- Vercel Postgres persistence with local browser fallback
- Dedicated StayVisible table separate from the CRE conference tracker
- Postgres schema file for setup
- OpenAI-backed LinkedIn draft generation endpoint with a local fallback
- Settings placeholder for a future connected email inbox
- Vercel-ready environment variables

## Core workflows

- Add, edit, and delete CRE clients
- Store client title, market location, CRE niche, voice data, writing samples, words to use, words to avoid, hashtags, and approval contacts
- Create content submissions for events, deals, market updates, conferences, and general posts
- Capture notes, key takeaway, people to tag, companies to tag, post goal, and photo filenames
- Generate 3 LinkedIn post options, 1 shorter version per option, hashtags, photo order notes, and AI notes
- Save and manually edit drafts in the approval queue
- Move drafts through draft, needs review, approved, scheduled, and posted statuses
- Schedule drafts in the content calendar
- Reserve a Settings area for connecting Gmail or Outlook later

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create your local environment file:

```bash
cp .env.example .env.local
```

3. Add credentials to `.env.local`. Use the same Vercel Postgres values as your CRE conference tracker, plus a StayVisible workspace id:

```bash
POSTGRES_URL=your_vercel_postgres_url
POSTGRES_PRISMA_URL=your_vercel_postgres_prisma_url
POSTGRES_URL_NON_POOLING=your_vercel_postgres_non_pooling_url
POSTGRES_USER=your_vercel_postgres_user
POSTGRES_HOST=your_vercel_postgres_host
POSTGRES_PASSWORD=your_vercel_postgres_password
POSTGRES_DATABASE=your_vercel_postgres_database
STAYVISIBLE_WORKSPACE_ID=stayvisible
OPENAI_API_KEY=your_openai_api_key
EMAIL_PROVIDER=gmail_or_outlook_later
EMAIL_CLIENT_ID=reserved_for_email_oauth
EMAIL_CLIENT_SECRET=reserved_for_email_oauth
```

4. Run the app:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

If the browser opens to a blank page, stop the running server with `Control-C`, then run:

```bash
npm run dev:local
```

Open `http://127.0.0.1:3000`. If port 3000 is stuck, close the old terminal session or restart your terminal before running the command again.

## Vercel Postgres

StayVisible stores its data in `stayvisible_app_data`, a separate table from the CRE conference tracker. The app will create this table automatically when `POSTGRES_URL` is configured.

You can also run `postgres/schema.sql` manually in your Vercel Postgres SQL console.

The current implementation stores clients, submissions, and drafts as one JSON document per workspace. That keeps the MVP simple and isolated. If you later want reporting or multi-user permissions at the row level, split this into relational tables.

## OpenAI generation

The server route at `app/api/generate/route.ts` uses `OPENAI_API_KEY`. If the key is missing, the app returns realistic fallback drafts so the MVP remains usable without credentials.

The AI prompt is constrained to:

- Use only details from the selected client profile and submission
- Reflect the client's tone, writing samples, CRE niche, words to use, words to avoid, and preferred hashtags
- Avoid inventing facts, metrics, quotes, deal terms, names, or outcomes
- Generate LinkedIn content only

## Notes for production

- Add auth middleware before sharing externally.
- Add row-level user/workspace ownership if multiple teams will use the same deployment.
- Add a real file upload service for photos; Vercel Postgres stores the app records, not image binaries.
- Wire the Settings email connection card to Gmail or Outlook OAuth when approval emails are ready.
- Consider adding a review link or client portal after the internal approval workflow is stable.
