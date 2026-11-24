create table if not exists public.game_requests (
  id uuid primary key default gen_random_uuid(),
  platform public.game_platform not null
    check (platform in ('steam', 'roblox')),
  reference text not null,
  external_id varchar(64) not null,
  roblox_id_type text not null default 'place'
    check (roblox_id_type in ('place', 'universe')),
  note text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  review_note text,
  approved_game_id uuid references public.games(id) on delete set null,
  created_at timestamp with time zone default now() not null,
  reviewed_at timestamp with time zone
);

create unique index if not exists game_requests_pending_unique
  on public.game_requests(platform, external_id)
  where status = 'pending';
create index if not exists game_requests_status_created_at_idx
  on public.game_requests(status, created_at desc);

alter table public.game_requests enable row level security;

create or replace function public.approve_game_request(
  p_request_id uuid,
  p_game jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request_status text;
  v_game_id uuid;
  v_updated_request_id uuid;
begin
  select status
  into v_request_status
  from public.game_requests
  where id = p_request_id
  for update;

  if v_request_status is distinct from 'pending' then
    return null;
  end if;

  v_game_id := public.create_game_with_tags(p_game);

  update public.game_requests
  set
    status = 'approved',
    approved_game_id = v_game_id,
    reviewed_at = now()
  where id = p_request_id
    and status = 'pending'
  returning id into v_updated_request_id;

  if v_updated_request_id is null then
    return null;
  end if;

  return v_game_id;
end;
$$;

revoke all on function public.approve_game_request(uuid, jsonb) from public;
grant execute on function public.approve_game_request(uuid, jsonb) to service_role;
