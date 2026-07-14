-- Run this once in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query).
-- It creates a single table that stores the entire CRM state as JSON, plus the
-- policies that let the app read/write it, and enables realtime updates so all
-- connected users see each other's changes instantly (no page refresh needed).

create table if not exists crm_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table crm_state enable row level security;

-- These policies allow anyone with your project's public "anon" key to read
-- and write this table. That's fine for a small internal tool used by a
-- trusted team, but it means the URL + anon key together grant full access to
-- your CRM data. Don't publish them anywhere public. If you later want proper
-- per-user logins, add Supabase Auth and tighten these policies to
-- `using (auth.uid() is not null)`.
create policy "Allow read" on crm_state for select using (true);
create policy "Allow insert" on crm_state for insert with check (true);
create policy "Allow update" on crm_state for update using (true);

-- Enable realtime broadcasts for this table so the app can push live updates
-- to every connected user instead of polling.
alter publication supabase_realtime add table crm_state;
