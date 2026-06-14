# CRE Content Hub

CRE Content Hub is a private MVP dashboard for managing done-for-you LinkedIn and X content for commercial real estate professionals.

## What is included

- Next.js App Router with TypeScript
- Tailwind CSS SaaS-style dashboard UI
- Placeholder auth state with Supabase-ready structure
- Local browser storage for MVP CRUD workflows
- Supabase schema and seed data
- OpenAI-backed draft generation endpoint with a local fallback
- Settings placeholder for a future connected email inbox
- Vercel-ready environment variables

## Core workflows

- Add, edit, and delete clients
- Store client voice data, writing samples, words to use, words to avoid, and hashtags
- Create event submissions with notes, tags, and photo filename capture
- Generate 3 LinkedIn posts and 1 X post
- Save and manually edit drafts
- Move drafts through sent, approved, and posted statuses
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

3. Add credentials to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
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

## Supabase

Run `supabase/schema.sql` in the Supabase SQL editor to create:

- `clients`
- `event_submissions`
- `post_drafts`
- `event-photos` storage bucket
- Row level security policies for authenticated users

Run `supabase/seed.sql` after the schema if you want sample records. The seed data omits `owner_id` so it is best for quick local database previews. For production auth, insert rows with the authenticated user's ID.

## OpenAI generation

The server route at `app/api/generate/route.ts` uses `OPENAI_API_KEY`. If the key is missing, the app returns realistic fallback drafts so the MVP remains usable without credentials.

## Notes for production

- Replace local browser storage in `lib/storage.ts` with Supabase queries.
- Add Supabase auth middleware to protect routes.
- Upload event photos to the `event-photos` bucket and store signed URLs or storage paths in `event_submissions.photos`.
- Add owner-scoped queries using `auth.uid()` once auth is enabled.
- Wire the Settings email connection card to Gmail or Outlook OAuth when approval emails are ready.
- Consider adding a review link or client portal after the internal approval workflow is stable.
