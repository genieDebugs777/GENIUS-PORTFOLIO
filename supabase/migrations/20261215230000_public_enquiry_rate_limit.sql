-- PROJECT GENIUS. | Public enquiry endpoint hardening
-- Keep enquiries RLS and privileges unchanged: NO anon INSERT policy.
-- Only the Edge Function's service role may reserve rate-limit slots.

create table if not exists private.enquiry_rate_events (
  id bigint generated always as identity primary key,
  actor_hash text not null,
  created_at timestamptz not null default now(),
  constraint enquiry_actor_hash_valid check (actor_hash ~ '^[a-f0-9]{64}$')
);

create index if not exists enquiry_rate_actor_time_idx
  on private.enquiry_rate_events (actor_hash, created_at desc);

revoke all on private.enquiry_rate_events from public, anon, authenticated;

create or replace function public.reserve_enquiry_slot(p_actor_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent_count integer;
begin
  if p_actor_hash is null or p_actor_hash !~ '^[a-f0-9]{64}$' then
    return false;
  end if;

  -- Serialize submissions from the same actor to avoid race conditions.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_actor_hash, 0));

  select count(*) into recent_count
  from private.enquiry_rate_events
  where actor_hash = p_actor_hash
    and created_at > now() - interval '1 hour';

  if recent_count >= 5 then
    return false;
  end if;

  insert into private.enquiry_rate_events(actor_hash) values (p_actor_hash);
  -- Opportunistic cleanup; run infrequently by selecting a small fraction of calls.
  if pg_catalog.random() < 0.03 then
    delete from private.enquiry_rate_events
      where created_at < now() - interval '2 days';
  end if;
  return true;
end;
$$;

revoke all on function public.reserve_enquiry_slot(text) from public, anon, authenticated;
grant execute on function public.reserve_enquiry_slot(text) to service_role;
