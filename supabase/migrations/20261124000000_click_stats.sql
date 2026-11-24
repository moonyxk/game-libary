alter table public.games
  add column if not exists click_count bigint not null default 0;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'games_click_count_nonnegative'
      and conrelid = 'public.games'::regclass
  ) then
    alter table public.games
      add constraint games_click_count_nonnegative
      check (click_count >= 0);
  end if;
end
$$;

create index if not exists games_click_count_idx
  on public.games(click_count desc);

create or replace function public.increment_game_click_count(p_game_id uuid)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_click_count bigint;
begin
  update public.games
  set click_count = click_count + 1
  where id = p_game_id
  returning click_count into v_click_count;

  return v_click_count;
end;
$$;

revoke all on function public.increment_game_click_count(uuid) from public;
grant execute on function public.increment_game_click_count(uuid) to service_role;
