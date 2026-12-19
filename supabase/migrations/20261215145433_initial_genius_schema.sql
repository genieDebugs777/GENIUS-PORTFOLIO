-- PROJECT GENIUS. | Initial schema | 2026-12-15
-- Admin accounts are provisioned manually after Supabase Auth account creation.
-- Public enquiry submissions are intentionally disabled in this migration.

create extension if not exists pgcrypto with schema extensions;

-- Helpers live outside the exposed public API schema.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function private.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users a
    where a.user_id = (select auth.uid())
  );
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

create or replace function private.touch_updated_at()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.touch_updated_at() from public, anon, authenticated;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) between 1 and 160),
  summary text not null default '',
  description text not null default '',
  project_type text not null default 'academic',
  role text not null default '',
  year integer check (year between 2000 and 2100),
  technologies text[] not null default '{}',
  cover_image text,
  repository_url text,
  live_url text,
  featured boolean not null default false,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects(id) on delete cascade,
  overview text not null default '',
  problem text not null default '',
  solution text not null default '',
  responsibilities text not null default '',
  architecture text not null default '',
  implementation text not null default '',
  challenges text not null default '',
  outcomes text not null default '',
  architecture_image text,
  additional_sections jsonb not null default '[]'::jsonb
    check (jsonb_typeof(additional_sections) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.journey_milestones (
  id uuid primary key default gen_random_uuid(),
  year_label text not null,
  chapter_number integer not null check (chapter_number > 0),
  title text not null,
  subtitle text not null default '',
  narrative text not null default '',
  highlights text[] not null default '{}',
  image_url text,
  image_alt text not null default '',
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_content (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique check (content_key ~ '^[a-z0-9_]+(\.[a-z0-9_]+)*$'),
  content jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('career', 'collaboration', 'services', 'general')),
  sender_name text not null check (char_length(trim(sender_name)) between 1 and 100),
  sender_email text not null check (char_length(trim(sender_email)) between 3 and 254),
  message text not null check (char_length(trim(message)) between 1 and 3000),
  status text not null default 'new' check (status in ('new', 'in_progress', 'responded', 'closed', 'spam')),
  internal_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_public_order_idx on public.projects (featured desc, display_order, created_at desc)
  where status = 'published';
create index journey_public_order_idx on public.journey_milestones (display_order, chapter_number)
  where status = 'published';
create index enquiries_status_created_idx on public.enquiries (status, created_at desc);

create trigger touch_projects before update on public.projects
  for each row execute function private.touch_updated_at();
create trigger touch_case_studies before update on public.case_studies
  for each row execute function private.touch_updated_at();
create trigger touch_journey_milestones before update on public.journey_milestones
  for each row execute function private.touch_updated_at();
create trigger touch_site_content before update on public.site_content
  for each row execute function private.touch_updated_at();
create trigger touch_enquiries before update on public.enquiries
  for each row execute function private.touch_updated_at();

-- Enable RLS on every app table before granting access.
alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.case_studies enable row level security;
alter table public.journey_milestones enable row level security;
alter table public.site_content enable row level security;
alter table public.enquiries enable row level security;

-- Tighten baseline API privileges. PostgreSQL privileges and RLS both apply.
revoke all on public.admin_users, public.projects, public.case_studies,
  public.journey_milestones, public.site_content, public.enquiries
  from anon, authenticated;
grant select on public.projects, public.case_studies, public.journey_milestones,
  public.site_content to anon, authenticated;
grant insert, update, delete on public.projects, public.case_studies,
  public.journey_milestones, public.site_content to authenticated;
grant select, insert, update, delete on public.enquiries to authenticated;
-- admin_users intentionally has no direct client access or mutation grants.

-- Public visitors only see published records.
create policy projects_public_read on public.projects
  for select to anon, authenticated using (status = 'published');
create policy journey_public_read on public.journey_milestones
  for select to anon, authenticated using (status = 'published');
create policy site_content_public_read on public.site_content
  for select to anon, authenticated using (status = 'published');
create policy case_studies_public_read on public.case_studies
  for select to anon, authenticated using (
    exists (select 1 from public.projects p
            where p.id = project_id and p.status = 'published')
  );

-- Admins can manage draft and published content.
create policy projects_admin_all on public.projects
  for all to authenticated using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy case_studies_admin_all on public.case_studies
  for all to authenticated using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy journey_admin_all on public.journey_milestones
  for all to authenticated using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy site_content_admin_all on public.site_content
  for all to authenticated using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy enquiries_admin_all on public.enquiries
  for all to authenticated using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Deliberately NO public INSERT policy for enquiries.
-- A future validated server-side endpoint will accept and store submissions.
