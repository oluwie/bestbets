-- ============================================================
-- PROFILES
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_all"  on public.profiles for select using (true);
create policy "profiles_insert_own"  on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own"  on public.profiles for update using (auth.uid() = id);

-- Auto-create a profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- GAMES
-- ============================================================
create table public.games (
  id          uuid primary key default gen_random_uuid(),
  week        int  not null check (week between 1 and 18),
  season      int  not null,
  home_team   text not null,
  away_team   text not null,
  -- positive spread = home team is the favorite (home gives points)
  spread      numeric(5,1) not null default 0,
  total       numeric(5,1) not null default 45,
  kickoff_at  timestamptz  not null,
  home_score  int,
  away_score  int,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index games_week_season_idx on public.games (week, season);

alter table public.games enable row level security;

create policy "games_select_all" on public.games for select using (true);

-- ============================================================
-- PICKS
-- week + season are denormalized from the game to allow the
-- unique constraint enforcing one pick per type per week.
-- ============================================================
create table public.picks (
  id         uuid    primary key default gen_random_uuid(),
  user_id    uuid    not null references public.profiles on delete cascade,
  game_id    uuid    not null references public.games   on delete cascade,
  week       int     not null,
  season     int     not null,
  pick_type  text    not null check (pick_type in ('favorite','underdog','over','under')),
  is_locked  boolean not null default false,
  is_correct boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- One pick per type per user per week
  unique (user_id, week, season, pick_type)
);

create index picks_user_week_idx on public.picks (user_id, week, season);

alter table public.picks enable row level security;

create policy "picks_select_own"  on public.picks for select using (auth.uid() = user_id);
create policy "picks_insert_own"  on public.picks for insert with check (auth.uid() = user_id);
-- only allow updates on unlocked picks
create policy "picks_update_own"  on public.picks for update using (auth.uid() = user_id and is_locked = false);
create policy "picks_delete_own"  on public.picks for delete using (auth.uid() = user_id and is_locked = false);

-- ============================================================
-- LEADERBOARD VIEWS
-- Views run as the owner (postgres) so they bypass RLS and
-- can aggregate data across all users safely.
-- ============================================================

-- Per-week standings
create or replace view public.leaderboard as
select
  pk.user_id,
  pr.display_name,
  pk.week,
  pk.season,
  count(*)                                    as total_picks,
  count(*) filter (where pk.is_correct = true) as correct_picks
from public.picks pk
join public.profiles pr on pr.id = pk.user_id
where pk.is_correct is not null
group by pk.user_id, pr.display_name, pk.week, pk.season;

-- Season-level standings (used by the leaderboard page)
create or replace view public.season_leaderboard as
select
  pk.user_id,
  pr.display_name,
  pk.season,
  count(*)                                    as total_picks,
  count(*) filter (where pk.is_correct = true) as correct_picks
from public.picks pk
join public.profiles pr on pr.id = pk.user_id
where pk.is_correct is not null
group by pk.user_id, pr.display_name, pk.season;

-- ============================================================
-- SCORE PICKS
-- Called by admin once a game's final scores are entered.
-- Grading rules:
--   favorite  → the favored team (spread >= 0 ? home : away) wins outright
--   underdog  → the underdog team wins outright
--   over      → combined score exceeds the total line
--   under     → combined score is below the total line
-- ============================================================
create or replace function public.score_picks_for_game(p_game_id uuid)
returns void language plpgsql security definer as $$
declare
  g public.games%rowtype;
begin
  select * into g from public.games where id = p_game_id;

  if g.home_score is null or g.away_score is null then
    raise exception 'Game % has no scores set', p_game_id;
  end if;

  update public.picks
  set
    is_correct = case pick_type
      when 'favorite' then
        case when g.spread >= 0 then g.home_score > g.away_score
             else g.away_score > g.home_score end
      when 'underdog' then
        case when g.spread >= 0 then g.away_score > g.home_score
             else g.home_score > g.away_score end
      when 'over'  then (g.home_score + g.away_score) > g.total
      when 'under' then (g.home_score + g.away_score) < g.total
    end,
    is_locked  = true,
    updated_at = now()
  where game_id = p_game_id;
end;
$$;
