-- =============================================================
-- SEED: Stub NFL games for local development
-- Week 18 (2025 season) — future kickoffs so picks stay open
-- Weeks 1-3 (2025 season) — past kickoffs with final scores
-- =============================================================

-- -------------------------
-- Week 18 · Season 2025
-- Kickoffs in the future so users can make picks locally
-- -------------------------
insert into public.games (week, season, home_team, away_team, spread, total, kickoff_at) values
  (18, 2025, 'Kansas City Chiefs',     'Las Vegas Raiders',       -9.5, 44.5, '2026-12-20 18:00:00+00'),
  (18, 2025, 'Philadelphia Eagles',    'New York Giants',         -13.5, 40.0, '2026-12-20 18:00:00+00'),
  (18, 2025, 'Baltimore Ravens',       'Cleveland Browns',         -7.0, 41.5, '2026-12-20 18:00:00+00'),
  (18, 2025, 'San Francisco 49ers',    'Los Angeles Rams',         -3.0, 48.5, '2026-12-20 21:25:00+00'),
  (18, 2025, 'Dallas Cowboys',         'Washington Commanders',    2.5, 43.0, '2026-12-20 21:25:00+00'),
  (18, 2025, 'Buffalo Bills',          'Miami Dolphins',          -6.5, 46.5, '2026-12-21 18:00:00+00'),
  (18, 2025, 'Green Bay Packers',      'Chicago Bears',           -8.0, 42.0, '2026-12-21 18:00:00+00'),
  (18, 2025, 'Detroit Lions',          'Minnesota Vikings',       -4.5, 50.5, '2026-12-21 21:20:00+00');

-- -------------------------
-- Week 3 · Season 2025  (scored — for history)
-- -------------------------
insert into public.games (week, season, home_team, away_team, spread, total, kickoff_at, home_score, away_score) values
  (3, 2025, 'Kansas City Chiefs',   'Atlanta Falcons',      -6.5, 46.0, '2025-09-21 18:00:00+00', 22, 17),
  (3, 2025, 'Philadelphia Eagles',  'Tampa Bay Buccaneers', -3.5, 47.5, '2025-09-21 18:00:00+00', 33, 16),
  (3, 2025, 'Buffalo Bills',        'Jacksonville Jaguars', -7.0, 45.0, '2025-09-21 18:00:00+00', 28, 22),
  (3, 2025, 'Detroit Lions',        'Arizona Cardinals',    -9.5, 49.0, '2025-09-21 21:25:00+00', 20, 13);

-- -------------------------
-- Week 2 · Season 2025  (scored — for history)
-- -------------------------
insert into public.games (week, season, home_team, away_team, spread, total, kickoff_at, home_score, away_score) values
  (2, 2025, 'San Francisco 49ers', 'Minnesota Vikings',    -4.0, 48.5, '2025-09-14 18:00:00+00', 17, 24),
  (2, 2025, 'Baltimore Ravens',    'Las Vegas Raiders',    -9.0, 43.0, '2025-09-14 18:00:00+00', 34, 10),
  (2, 2025, 'Green Bay Packers',   'Indianapolis Colts',   -5.5, 44.5, '2025-09-14 21:25:00+00', 27, 20),
  (2, 2025, 'Dallas Cowboys',      'New York Giants',      -3.5, 41.0, '2025-09-14 21:25:00+00', 20, 15);

-- -------------------------
-- Week 1 · Season 2025  (scored — for history)
-- -------------------------
insert into public.games (week, season, home_team, away_team, spread, total, kickoff_at, home_score, away_score) values
  (1, 2025, 'Kansas City Chiefs',  'Baltimore Ravens',     -2.5, 49.5, '2025-09-07 17:00:00+00', 27, 20),
  (1, 2025, 'Philadelphia Eagles', 'Green Bay Packers',     1.5, 46.0, '2025-09-07 18:00:00+00', 34, 29),
  (1, 2025, 'Detroit Lions',       'Los Angeles Rams',     -4.0, 49.0, '2025-09-07 18:00:00+00', 26, 20),
  (1, 2025, 'Buffalo Bills',       'Miami Dolphins',       -6.0, 48.0, '2025-09-07 21:25:00+00', 31, 10);
