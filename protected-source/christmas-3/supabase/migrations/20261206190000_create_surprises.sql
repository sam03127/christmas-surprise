create table if not exists public.surprises (
  slug text primary key check (slug ~ '^[a-f0-9]{48}$'),
  content jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.surprises enable row level security;
revoke all on public.surprises from anon, authenticated;
grant all on public.surprises to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('surprise-photos', 'surprise-photos', true, 5242880, array['image/jpeg'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
