-- Unique constraint so upsert on (home_team, away_team, kickoff_at) works cleanly
alter table public.games
  add constraint games_home_away_kickoff_unique
  unique (home_team, away_team, kickoff_at);
