-- Every job found by the search, with score, category and stage. Read only through the jobs-dashboard function.
create table public.jh_pool (
  id text primary key,
  company text, title text, location text, country text, family text, source text, url text,
  found_on date, years int, score int, ats int, hm int, rank_score int,
  category text, stage text, stage_note text, why text,
  flags jsonb, missing jsonb, batch_on date, carried boolean default false,
  updated_at timestamptz default now()
);
create index jh_pool_found_on on public.jh_pool (found_on desc);
alter table public.jh_pool enable row level security;
revoke all on public.jh_pool from anon, authenticated;
