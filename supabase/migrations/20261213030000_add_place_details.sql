-- Photos, short facts and the source that confirmed each place. Introductions now come from
-- Wikipedia (source_url), while weather and safety warnings stay with the travel guide (guide_url).

alter table public.places add column if not exists facts jsonb;
alter table public.places add column if not exists photo jsonb;
alter table public.places add column if not exists checked_with text;
alter table public.destinations add column if not exists guide_url text;
alter table public.countries add column if not exists guide_url text;

-- Places that no second source confirms stay in the table but aren't shown.
drop policy if exists "Anyone can read places" on public.places;
drop policy if exists "Anyone can read confirmed places" on public.places;
create policy "Anyone can read confirmed places" on public.places for select to anon, authenticated using (checked_with is not null);
