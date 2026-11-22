create table if not exists public.websites (
  id uuid primary key default gen_random_uuid(),
  title varchar(180) not null,
  url text not null unique,
  description varchar(1200),
  category varchar(40),
  favicon_url text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create index if not exists websites_title_idx
  on public.websites(title);
create index if not exists websites_created_at_idx
  on public.websites(created_at);

alter table public.websites enable row level security;
