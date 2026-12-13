-- Travel catalog: countries, destinations and the places in them.
-- Filled by scripts/catalog from Wikivoyage, Wikidata and Wikimedia Commons.

create table if not exists public.countries (
  id text primary key,
  code text not null unique,
  name text not null,
  continent text not null,
  subregion text,
  aliases text[] not null default '{}',
  description text not null default '',
  warning text,
  capital text,
  currency text,
  languages text[] not null default '{}',
  population bigint,
  population_year integer,
  latitude double precision,
  longitude double precision,
  photo jsonb,
  source_url text
);

create table if not exists public.destinations (
  id text primary key,
  country_id text not null references public.countries (id),
  name text not null,
  region text,
  categories text[] not null default '{}',
  aliases text[] not null default '{}',
  description text not null default '',
  latitude double precision not null,
  longitude double precision not null,
  climate jsonb,
  photo jsonb,
  source_url text not null
);

create table if not exists public.places (
  id text primary key,
  destination_id text not null references public.destinations (id) on delete cascade,
  kind text not null check (kind in ('sight', 'activity', 'food', 'stay')),
  rank integer not null,
  name text not null,
  description text not null,
  area text,
  address text,
  latitude double precision not null,
  longitude double precision not null,
  website text check (website is null or website ~ '^https?://'),
  wikidata_id text,
  source_url text not null
);

create index if not exists destinations_country_id_idx on public.destinations (country_id);
create index if not exists places_destination_kind_rank_idx on public.places (destination_id, kind, rank);

-- Everyone can read the catalog. There are no write policies, so the site can't change it.
alter table public.countries enable row level security;
alter table public.destinations enable row level security;
alter table public.places enable row level security;

drop policy if exists "Anyone can read countries" on public.countries;
create policy "Anyone can read countries" on public.countries for select to anon, authenticated using (true);
drop policy if exists "Anyone can read destinations" on public.destinations;
create policy "Anyone can read destinations" on public.destinations for select to anon, authenticated using (true);
drop policy if exists "Anyone can read places" on public.places;
create policy "Anyone can read places" on public.places for select to anon, authenticated using (true);

revoke insert, update, delete, truncate, references, trigger on public.countries, public.destinations, public.places from anon, authenticated;
grant select on public.countries, public.destinations, public.places to anon, authenticated;
