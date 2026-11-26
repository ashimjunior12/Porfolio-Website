# Portfolio

Personal site (About, Blog, Notes, Tech) with a private `/admin` editor. Same stack as DevPrep:
Vite + React + TypeScript, Tailwind CSS v4 + shadcn/ui (Base UI), Supabase, react-markdown + Prism.

```bash
npm install
cp .env.example .env.local   # add your Supabase URL + anon key
npm run dev                  # http://localhost:5173, editor at /admin
npm run build                # type-check + production build to dist/
```

## Supabase

1. SQL Editor → run `supabase/schema.sql` (creates `portfolio_entries` and `portfolio_admins`).
2. Authentication → Users: create your account (or reuse one), then make it an admin:
   ```sql
   insert into public.portfolio_admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
3. Sign in at `/admin`. If the table is empty, **Import starter content** copies `src/data/seed.json` into it.

Visitors can read entries; only admins can write (row level security). Without Supabase env vars the
site uses `src/data/seed.json` and `/admin` saves to this browser only. If Supabase can't be reached,
the public site falls back to the seed content and `/admin` shows the error.

On Vercel, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Project → Settings → Environment Variables.

## Layout

- `src/features/site` – public pages (styles in `src/styles/site.css`)
- `src/features/admin` – login, entry list, editor
- `src/data` – store + repositories (Supabase / localStorage), seed content
- `src/components/common`, `src/components/ui` – shared with DevPrep's design
