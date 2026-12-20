-- =====================================================================
-- Tradevantage — journal de thèse (une note par valeur et par utilisateur)
-- À coller après 001_init.sql : SQL Editor → New query → Run.
-- =====================================================================
create table if not exists public.investment_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  symbol text not null check (symbol ~ '^[A-Z0-9_]{1,20}:[A-Z0-9._!-]{1,20}$'),
  thesis text not null default '' check (char_length(thesis) <= 4000),
  target numeric check (target is null or target > 0),
  review_at date,
  updated_at timestamptz not null default now(),
  unique (user_id, symbol)
);
alter table public.investment_notes enable row level security;

drop policy if exists "notes: lecture" on public.investment_notes;
create policy "notes: lecture" on public.investment_notes
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "notes: ajout" on public.investment_notes;
create policy "notes: ajout" on public.investment_notes
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "notes: modification" on public.investment_notes;
create policy "notes: modification" on public.investment_notes
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "notes: suppression" on public.investment_notes;
create policy "notes: suppression" on public.investment_notes
  for delete to authenticated using (user_id = auth.uid());

-- La date de mise à jour suit chaque modification.
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists investment_notes_touch on public.investment_notes;
create trigger investment_notes_touch before update on public.investment_notes
  for each row execute function public.touch_updated_at();
