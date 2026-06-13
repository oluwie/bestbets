# NFL Picks (bestbets)

A Next.js + Supabase app for weekly NFL picks (favorite/underdog/over/under) and an
opt-in "Survivor" pool.

## Stack

- Next.js 15 (App Router, Server Actions)
- Supabase (Postgres, Auth, RLS)
- Tailwind CSS

## Local development

Requires the [Supabase CLI](https://supabase.com/docs/guides/cli) and Docker.

1. Copy `.env.local.example` to `.env.local` and fill in values:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
     — for local dev, run `supabase start` once and use the printed local values
     (the default local demo keys also work).
   - `THE_ODDS_API_KEY` — get a free key at https://the-odds-api.com (used by
     `POST /api/games/sync` to populate the `games` table).

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the app (this also starts the local Supabase stack and applies migrations):

   ```bash
   npm run dev
   ```

## Database migrations

Schema lives in `supabase/migrations/`. Apply them with:

```bash
npx supabase migration up
```

`npm run dev` runs this automatically on startup.

## Deployment

- Deploy the Next.js app (e.g. Vercel). Set the environment variables above in the
  hosting provider's dashboard — **do not commit `.env.local`**.
- Point `NEXT_PUBLIC_SUPABASE_URL` / keys at your hosted Supabase project, and apply
  the migrations in `supabase/migrations/` to that project (`npx supabase db push`
  or `npx supabase migration up --linked`, after `npx supabase link`).
- Make a user an admin by setting `profiles.is_admin = true` for their row.
- Use `/admin/scores` to enter final scores (grades both regular picks and survivor
  picks), and `/admin/survivor` to enable the Survivor pool per user.
- Sync the week's games/odds via `POST /api/games/sync` (admin-only).
