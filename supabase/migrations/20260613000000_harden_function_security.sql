-- ============================================================
-- HARDEN SECURITY DEFINER FUNCTIONS
-- These functions should only run via the Postgres trigger
-- system (handle_new_user, validate_survivor_pick) or via the
-- service-role client from admin server actions
-- (score_*_for_game). Pin search_path and revoke RPC access so
-- they can't be called via PostgREST by anon/authenticated.
-- ============================================================

alter function public.handle_new_user() set search_path = public;
alter function public.score_picks_for_game(uuid) set search_path = public;
alter function public.score_survivor_picks_for_game(uuid) set search_path = public;
alter function public.validate_survivor_pick() set search_path = public;

-- Postgres grants EXECUTE to PUBLIC by default, which anon/authenticated
-- inherit — revoke from PUBLIC (covers anon/authenticated too).
revoke execute on function public.handle_new_user() from public;
revoke execute on function public.score_picks_for_game(uuid) from public;
revoke execute on function public.score_survivor_picks_for_game(uuid) from public;
