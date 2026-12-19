-- Add public presentation metadata to the existing canonical projects table.
-- Preserve existing content, IDs, case-study relationships, RLS and policies.
alter table public.projects
  add column if not exists category text not null default 'Software Engineering',
  add column if not exists discipline text not null default 'application',
  add column if not exists lifecycle_status text not null default 'prototype',
  add column if not exists origin text not null default 'academic',
  add column if not exists collaborative boolean not null default false,
  add column if not exists featured_order integer;

alter table public.projects
  add constraint projects_discipline_valid check (discipline in ('application','security','infrastructure','database','research')),
  add constraint projects_lifecycle_valid check (lifecycle_status in ('prototype','completed','research')),
  add constraint projects_origin_valid check (origin in ('academic','personal'));

-- Backfill only the previously imported projects. Run once as a numbered migration.
update public.projects set category = 'Mobile & Backend Engineering', discipline = 'application', lifecycle_status = 'prototype', origin = 'academic', collaborative = true, featured_order = 1 where slug = 'link-ride';
update public.projects set category = 'Full-stack Web Development', discipline = 'application', lifecycle_status = 'completed', origin = 'academic', collaborative = false, featured_order = 2 where slug = 'kasi2kasi-connect';
update public.projects set category = 'Native Android Development', discipline = 'application', lifecycle_status = 'prototype', origin = 'academic', collaborative = false, featured_order = 3 where slug = 'tripbuddy';
update public.projects set category = 'Enterprise Java & Real-time Systems', discipline = 'application', lifecycle_status = 'completed', origin = 'academic', collaborative = false, featured_order = 4 where slug = 'city-church-notifications';
update public.projects set category = 'Desktop Application Development', discipline = 'application', lifecycle_status = 'prototype', origin = 'academic', collaborative = false, featured_order = 999 where slug = 'insurance-management';
update public.projects set category = 'Cybersecurity & Threat Analysis', discipline = 'security', lifecycle_status = 'completed', origin = 'academic', collaborative = false, featured_order = 999 where slug = 'stellarpay-threat-modelling';
update public.projects set category = 'Database Engineering', discipline = 'database', lifecycle_status = 'completed', origin = 'academic', collaborative = false, featured_order = 999 where slug = 'modise-cultural-facility';
update public.projects set category = 'Systems & Infrastructure', discipline = 'infrastructure', lifecycle_status = 'completed', origin = 'academic', collaborative = false, featured_order = 999 where slug = 'technova-server-infrastructure';
update public.projects set category = 'Network Security Analysis', discipline = 'security', lifecycle_status = 'completed', origin = 'academic', collaborative = false, featured_order = 999 where slug = 'busybugs-network-security';
update public.projects set category = 'Distributed Systems Research', discipline = 'research', lifecycle_status = 'research', origin = 'academic', collaborative = false, featured_order = 999 where slug = 'database-mesh-research';
update public.projects set category = 'IoT & Network Engineering', discipline = 'infrastructure', lifecycle_status = 'prototype', origin = 'academic', collaborative = false, featured_order = 999 where slug = 'smart-university-laboratory';
