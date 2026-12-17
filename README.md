# Couple-Pet

Installable web app (add to home screen) with Supabase sign-in and data. Hosted on GitHub Pages.

## Run locally
```bash
cp .env.example .env   # fill in Supabase URL + publishable key
npm install
npm run dev
```

## Database
Run `supabase/migrations/0001_items.sql` in the Supabase SQL editor. Row-level security limits each user to their own rows.

## Deploy
1. Repo Settings → Pages → Source: **GitHub Actions**.
2. Repo Settings → Secrets and variables → Actions → **Variables**: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Push to `main`. App goes live at `https://<user>.github.io/<repo>/`.
4. Supabase → Authentication → URL Configuration: set Site URL to that address.

## Install on phone
- iPhone: open in Safari → Share → Add to Home Screen.
- Android: Chrome → Install app.

## Claude skills included
`.claude/skills`: caveman (terse output, fewer tokens) and ui-ux-pro-max (design data). See `CLAUDE.md`.
