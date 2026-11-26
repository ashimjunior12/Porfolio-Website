-- Portfolio schema. Run once in Supabase -> SQL Editor -> New query -> Run.
-- Everyone can read entries; only users listed in portfolio_admins can write.

create table if not exists public.portfolio_entries (
  id          text        primary key,
  kind        text        not null check (kind in ('blog', 'note')),
  title       text        not null,
  date        date        not null default current_date,
  tags        text[]      not null default '{}',
  summary     text        not null default '',
  body        text        not null default '',
  link        text        not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists portfolio_entries_kind_date on public.portfolio_entries (kind, date desc);

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.portfolio_entries enable row level security;
alter table public.portfolio_admins  enable row level security;

create or replace function public.is_portfolio_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.portfolio_admins where user_id = (select auth.uid()));
$$;

drop policy if exists "Public read" on public.portfolio_entries;
create policy "Public read" on public.portfolio_entries
  for select to anon, authenticated using (true);

drop policy if exists "Admin write" on public.portfolio_entries;
create policy "Admin write" on public.portfolio_entries
  for all to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));

drop policy if exists "See own admin row" on public.portfolio_admins;
create policy "See own admin row" on public.portfolio_admins
  for select to authenticated using ((select auth.uid()) = user_id);

grant select on public.portfolio_entries to anon, authenticated;
grant insert, update, delete on public.portfolio_entries to authenticated;
grant select on public.portfolio_admins to authenticated;

-- Keep updated_at fresh on edits.
create or replace function public.portfolio_touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists portfolio_entries_touch on public.portfolio_entries;
create trigger portfolio_entries_touch before update on public.portfolio_entries
  for each row execute function public.portfolio_touch();

-- Then make yourself an admin (replace the email with your Supabase Auth user):
-- insert into public.portfolio_admins (user_id)
--   select id from auth.users where email = 'you@example.com';
