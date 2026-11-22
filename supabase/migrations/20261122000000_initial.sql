create extension if not exists pgcrypto;

do $$
begin
  create type public.game_platform as enum ('steam', 'roblox');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.metadata_source as enum ('steam', 'roblox', 'igdb', 'manual');
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  platform public.game_platform not null,
  external_id varchar(64) not null,
  title varchar(180) not null,
  cover_image_url text not null,
  source_url text not null,
  description text,
  metadata_source public.metadata_source not null,
  igdb_id varchar(64),
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name varchar(40) not null,
  normalized_name varchar(40) not null unique
);

create table if not exists public.game_tags (
  game_id uuid not null references public.games(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (game_id, tag_id)
);

create unique index if not exists games_platform_external_id_unique
  on public.games(platform, external_id);
create index if not exists games_platform_created_at_idx
  on public.games(platform, created_at);
create index if not exists games_title_idx
  on public.games(title);

alter table public.games enable row level security;
alter table public.tags enable row level security;
alter table public.game_tags enable row level security;

create or replace function public.create_game_with_tags(p_game jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_game_id uuid;
  v_tag_name text;
  v_tag_id uuid;
begin
  insert into public.games (
    platform,
    external_id,
    title,
    cover_image_url,
    source_url,
    description,
    metadata_source,
    igdb_id
  )
  values (
    (p_game ->> 'platform')::public.game_platform,
    p_game ->> 'external_id',
    p_game ->> 'title',
    p_game ->> 'cover_image_url',
    p_game ->> 'source_url',
    nullif(p_game ->> 'description', ''),
    (p_game ->> 'metadata_source')::public.metadata_source,
    nullif(p_game ->> 'igdb_id', '')
  )
  returning id into v_game_id;

  for v_tag_name in
    select value
    from jsonb_array_elements_text(coalesce(p_game -> 'tags', '[]'::jsonb)) as value
  loop
    insert into public.tags (name, normalized_name)
    values (v_tag_name, lower(regexp_replace(v_tag_name, '\s+', ' ', 'g')))
    on conflict (normalized_name) do update
      set normalized_name = excluded.normalized_name
    returning id into v_tag_id;

    insert into public.game_tags (game_id, tag_id)
    values (v_game_id, v_tag_id)
    on conflict do nothing;
  end loop;

  return v_game_id;
end;
$$;

create or replace function public.update_game_with_tags(
  p_game_id uuid,
  p_game jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated_id uuid;
  v_tag_name text;
  v_tag_id uuid;
begin
  update public.games
  set
    title = p_game ->> 'title',
    cover_image_url = p_game ->> 'cover_image_url',
    source_url = p_game ->> 'source_url',
    description = nullif(p_game ->> 'description', ''),
    metadata_source = coalesce(
      (p_game ->> 'metadata_source')::public.metadata_source,
      metadata_source
    ),
    igdb_id = nullif(p_game ->> 'igdb_id', ''),
    updated_at = now()
  where id = p_game_id
  returning id into v_updated_id;

  if v_updated_id is null then
    return null;
  end if;

  delete from public.game_tags where game_id = v_updated_id;

  for v_tag_name in
    select value
    from jsonb_array_elements_text(coalesce(p_game -> 'tags', '[]'::jsonb)) as value
  loop
    insert into public.tags (name, normalized_name)
    values (v_tag_name, lower(regexp_replace(v_tag_name, '\s+', ' ', 'g')))
    on conflict (normalized_name) do update
      set normalized_name = excluded.normalized_name
    returning id into v_tag_id;

    insert into public.game_tags (game_id, tag_id)
    values (v_updated_id, v_tag_id)
    on conflict do nothing;
  end loop;

  return v_updated_id;
end;
$$;

revoke all on function public.create_game_with_tags(jsonb) from public;
revoke all on function public.update_game_with_tags(uuid, jsonb) from public;
grant execute on function public.create_game_with_tags(jsonb) to service_role;
grant execute on function public.update_game_with_tags(uuid, jsonb) to service_role;
