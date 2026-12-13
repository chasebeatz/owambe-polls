-- Owambe Polls: db/002-party-features.sql
-- Run once in the Supabase SQL Editor, AFTER db/schema.sql.
-- Adds: auto-close timer, hide-results-until-reveal, and events (many polls, one QR code).

-- 1. New poll settings -------------------------------------------------------

-- When set, voting stops at this time (the auto-close timer).
alter table polls add column if not exists closes_at timestamptz;
-- While true, guests and the big screen don't see the counts.
alter table polls add column if not exists results_hidden boolean not null default false;

-- 2. Events: a night with several polls, one QR code --------------------------

create table if not exists events (
  id bigint generated always as identity primary key,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  code text not null unique default substr(md5(random()::text), 1, 6),
  name text not null check (length(trim(name)) between 1 and 80),
  current_poll_id bigint,
  created_at timestamptz not null default now()
);

alter table polls add column if not exists event_id bigint references events (id) on delete set null;
alter table events drop constraint if exists events_current_poll_id_fkey;
alter table events
  add constraint events_current_poll_id_fkey
  foreign key (current_poll_id) references polls (id) on delete set null;

create index if not exists events_owner_id_created_at on events (owner_id, created_at desc);
create index if not exists polls_event_id on polls (event_id);

alter table events enable row level security;
grant select on events to anon, authenticated;
grant insert, update, delete on events to authenticated;

drop policy if exists "Anyone can see events" on events;
drop policy if exists "Hosts create events as themselves" on events;
drop policy if exists "Hosts change their own events" on events;
drop policy if exists "Hosts delete their own events" on events;

create policy "Anyone can see events"
  on events for select to anon, authenticated
  using (true);

create policy "Hosts create events as themselves"
  on events for insert to authenticated
  with check (owner_id = (select auth.uid()) and current_poll_id is null);

-- The poll on screen must be one of this event's polls.
create policy "Hosts change their own events"
  on events for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and (current_poll_id is null or exists (
      select 1 from polls
      where polls.id = events.current_poll_id and polls.event_id = events.id
    ))
  );

create policy "Hosts delete their own events"
  on events for delete to authenticated
  using (owner_id = (select auth.uid()));

-- A poll can only be put in the host's own event.
drop policy if exists "Hosts create polls as themselves" on polls;
create policy "Hosts create polls as themselves"
  on polls for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and (event_id is null or exists (
      select 1 from events
      where events.id = polls.event_id and events.owner_id = (select auth.uid())
    ))
  );

drop policy if exists "Hosts change their own polls" on polls;
create policy "Hosts change their own polls"
  on polls for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and (event_id is null or exists (
      select 1 from events
      where events.id = polls.event_id and events.owner_id = (select auth.uid())
    ))
  );

-- 3. Closed means closed, including when the timer runs out -------------------

drop policy if exists "Anyone can vote on an open poll" on votes;
create policy "Anyone can vote on an open poll"
  on votes for insert to anon, authenticated
  with check (exists (
    select 1 from polls
    where polls.id = votes.poll_id
      and polls.is_open
      and (polls.closes_at is null or polls.closes_at > now())
  ));

-- 4. Hidden results: the view gives no counts until the host reveals them -----

create or replace view poll_results with (security_invoker = true) as
select
  o.poll_id,
  o.id as option_id,
  o.label,
  o.position,
  case
    when p.results_hidden and p.owner_id is distinct from (select auth.uid()) then null
    else count(v.id)::int
  end as votes
from options o
join polls p on p.id = o.poll_id
left join votes v on v.option_id = o.id
group by o.poll_id, o.id, o.label, o.position, p.results_hidden, p.owner_id;

-- 5. Live updates: closing, revealing and "next poll" reach every screen at once

-- Only adds each table if it isn't in Realtime yet (so this is safe to run twice).
do $$
declare t text;
begin
  foreach t in array array['votes', 'polls', 'events'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- 6. Check: this last result should say every item is true -------------------

select
  exists (select 1 from information_schema.columns where table_name = 'polls' and column_name = 'closes_at') as has_timer,
  exists (select 1 from information_schema.columns where table_name = 'polls' and column_name = 'results_hidden') as has_hide_results,
  exists (select 1 from information_schema.tables where table_name = 'events') as has_events,
  (select relrowsecurity from pg_class where oid = 'public.events'::regclass) as events_rls_on,
  (select count(*) = 3 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public'
       and tablename in ('votes', 'polls', 'events')) as realtime_on;
