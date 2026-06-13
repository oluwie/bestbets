-- ============================================================
-- SURVIVOR FEATURE
-- ============================================================

-- Per-user opt-in flag, set by an admin
alter table public.profiles
  add column survivor_enabled boolean not null default false;

-- ============================================================
-- SURVIVOR PICKS
-- One pick per user per week. A team can only be used once
-- per user per season (push picks count as "used").
-- ============================================================
create table public.survivor_picks (
  id         uuid    primary key default gen_random_uuid(),
  user_id    uuid    not null references public.profiles on delete cascade,
  game_id    uuid    not null references public.games on delete cascade,
  week       int     not null check (week between 1 and 18),
  season     int     not null,
  team       text    not null,
  result     text    not null default 'pending' check (result in ('pending','win','loss','push')),
  is_locked  boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- one survivor pick per user per week per season
  unique (user_id, week, season),
  -- a team can only be picked once per user per season
  unique (user_id, season, team)
);

create index survivor_picks_user_season_idx on public.survivor_picks (user_id, season);
create index survivor_picks_game_idx on public.survivor_picks (game_id);

alter table public.survivor_picks enable row level security;

create policy "survivor_picks_select_own" on public.survivor_picks for select using (auth.uid() = user_id);
create policy "survivor_picks_insert_own" on public.survivor_picks for insert with check (auth.uid() = user_id);
-- only allow updates/deletes on unlocked picks
create policy "survivor_picks_update_own" on public.survivor_picks for update using (auth.uid() = user_id and is_locked = false);
create policy "survivor_picks_delete_own" on public.survivor_picks for delete using (auth.uid() = user_id and is_locked = false);

-- Defense in depth: ensure the picked team actually belongs to the
-- referenced game, and the week/season match the game's.
create or replace function public.validate_survivor_pick()
returns trigger language plpgsql as $$
declare
  g public.games%rowtype;
begin
  select * into g from public.games where id = new.game_id;

  if g.id is null then
    raise exception 'Game not found';
  end if;

  if new.team <> g.home_team and new.team <> g.away_team then
    raise exception 'Team % is not part of game %', new.team, new.game_id;
  end if;

  if new.week <> g.week or new.season <> g.season then
    raise exception 'Week/season mismatch with game';
  end if;

  return new;
end;
$$;

create trigger survivor_picks_validate
  before insert or update on public.survivor_picks
  for each row execute function public.validate_survivor_pick();

-- ============================================================
-- SURVIVOR STATUS VIEW
-- Per user/season: whether eliminated, and as of which week.
-- ============================================================
create or replace view public.survivor_status as
select
  pr.id as user_id,
  pr.display_name,
  sp.season,
  bool_or(sp.result = 'loss') as is_eliminated,
  min(sp.week) filter (where sp.result = 'loss') as eliminated_week,
  count(sp.id) as picks_made,
  max(sp.week) filter (where sp.result <> 'pending') as last_graded_week
from public.profiles pr
join public.survivor_picks sp on sp.user_id = pr.id
where pr.survivor_enabled = true
group by pr.id, pr.display_name, sp.season;

grant select on public.survivor_status to authenticated;

-- ============================================================
-- SCORE SURVIVOR PICKS
-- Called by admin once a game's final scores are entered.
-- Grading rules:
--   tie  → push (survive, team still counts as used)
--   picked team outright wins → win
--   otherwise → loss (eliminated)
-- ============================================================
create or replace function public.score_survivor_picks_for_game(p_game_id uuid)
returns void language plpgsql security definer as $$
declare
  g public.games%rowtype;
begin
  select * into g from public.games where id = p_game_id;

  if g.home_score is null or g.away_score is null then
    raise exception 'Game % has no scores set', p_game_id;
  end if;

  update public.survivor_picks
  set
    result = case
      when g.home_score = g.away_score then 'push'
      when team = g.home_team and g.home_score > g.away_score then 'win'
      when team = g.away_team and g.away_score > g.home_score then 'win'
      else 'loss'
    end,
    is_locked  = true,
    updated_at = now()
  where game_id = p_game_id
    and result = 'pending';
end;
$$;
