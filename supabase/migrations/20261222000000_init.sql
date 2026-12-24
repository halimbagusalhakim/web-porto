-- Skema web porto: project, profil, admin, dan storage gambar.

create schema if not exists private;

-- Siapa yang boleh mengubah isi web. Punya akun saja tidak cukup.
create table private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.admins where user_id = (select auth.uid())
  );
$$;

revoke all on schema private from public, anon;
revoke all on private.admins from public, anon, authenticated;
revoke execute on function private.is_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- Dipanggil aplikasi untuk menentukan boleh masuk panel admin atau tidak.
create function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.is_admin();
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create table public.projects (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(title) between 1 and 120),
  summary text not null default '',
  description text not null default '',
  role text not null default '',
  year integer check (year between 1990 and 2100),
  tags text[] not null default '{}',
  cover_url text,
  gallery text[] not null default '{}',
  live_url text check (live_url ~ '^https?://'),
  repo_url text check (repo_url ~ '^https?://'),
  published boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_position_idx on public.projects (position, id);

create table public.profile (
  id smallint primary key default 1 check (id = 1),
  name text not null check (length(name) between 1 and 60),
  headline text not null default '',
  bio text not null default '',
  skills text[] not null default '{}',
  email text not null default '',
  photo_url text,
  contact_text text not null default '',
  links jsonb not null default '[]' check (jsonb_typeof(links) = 'array'),
  education jsonb not null default '[]' check (jsonb_typeof(education) = 'array'),
  experience jsonb not null default '[]' check (jsonb_typeof(experience) = 'array'),
  updated_at timestamptz not null default now()
);

create function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_touch before update on public.projects
  for each row execute function private.touch_updated_at();
create trigger profile_touch before update on public.profile
  for each row execute function private.touch_updated_at();

alter table public.projects enable row level security;
alter table public.profile enable row level security;

grant select on public.projects, public.profile to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant insert, update on public.profile to authenticated;

create policy "published projects are public" on public.projects
  for select to anon, authenticated using (published);
create policy "admin reads all projects" on public.projects
  for select to authenticated using ((select private.is_admin()));
create policy "admin inserts projects" on public.projects
  for insert to authenticated with check ((select private.is_admin()));
create policy "admin updates projects" on public.projects
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes projects" on public.projects
  for delete to authenticated using ((select private.is_admin()));

create policy "profile is public" on public.profile
  for select to anon, authenticated using (true);
create policy "admin inserts profile" on public.profile
  for insert to authenticated with check ((select private.is_admin()));
create policy "admin updates profile" on public.profile
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Bucket publik: siapa pun bisa melihat gambar, hanya admin yang bisa mengubah.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 52428800,
        array['image/webp', 'image/png', 'image/jpeg', 'image/avif', 'image/gif', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;

create policy "admin reads portfolio files" on storage.objects
  for select to authenticated
  using (bucket_id = 'portfolio' and (select private.is_admin()));
create policy "admin uploads portfolio files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio' and (select private.is_admin()));
create policy "admin deletes portfolio files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio' and (select private.is_admin()));
