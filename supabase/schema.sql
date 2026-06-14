create extension if not exists "uuid-ossp";

create type submission_status as enum ('new', 'drafting', 'sent for approval', 'approved', 'posted');
create type draft_status as enum ('draft', 'sent', 'approved', 'posted');
create type content_platform as enum ('LinkedIn', 'X');

create table public.clients (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null,
  company text not null,
  email text not null,
  linkedin_url text,
  industry_niche text,
  tone_preference text,
  writing_samples text,
  words_to_use text[] default '{}',
  words_to_avoid text[] default '{}',
  preferred_hashtags text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.event_submissions (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete cascade not null,
  event_name text not null,
  event_date date not null,
  location text,
  attendees text,
  key_takeaway text,
  tags text[] default '{}',
  photos text[] default '{}',
  status submission_status default 'new',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.post_drafts (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade,
  client_id uuid references public.clients(id) on delete cascade not null,
  event_id uuid references public.event_submissions(id) on delete cascade not null,
  platform content_platform not null,
  draft_text text not null,
  hashtags text[] default '{}',
  photo_order_notes text,
  revision_notes text,
  status draft_status default 'draft',
  scheduled_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.clients enable row level security;
alter table public.event_submissions enable row level security;
alter table public.post_drafts enable row level security;

create policy "Users can manage their clients"
  on public.clients
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can manage their event submissions"
  on public.event_submissions
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can manage their post drafts"
  on public.post_drafts
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

insert into storage.buckets (id, name, public)
values ('event-photos', 'event-photos', false)
on conflict (id) do nothing;
