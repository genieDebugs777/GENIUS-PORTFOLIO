-- An authenticated-only RPC that exposes just the caller's admin status.
-- It does not reveal the admin_users table and does not grant admin rights.
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select (select private.is_admin());
$$;

revoke all on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;
