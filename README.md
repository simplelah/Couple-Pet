# Couple-Pet

Installable web app (add to home screen) with Firebase sign-in and live-synced data. Hosted on GitHub Pages.

## Run locally
```bash
cp .env.example .env   # fill in Firebase web config
npm install
npm run dev
```

## Firebase setup
1. console.firebase.google.com → Add project.
2. Authentication → Sign-in method → enable **Email/Password**.
3. Firestore Database → Create database.
4. Firestore → Rules: paste `firestore.rules` → Publish. Each user reaches only their own data.
5. Project settings → Your apps → Web app → copy `firebaseConfig` values into `.env`.

## Deploy
1. Repo Settings → Pages → Source: **GitHub Actions**.
2. Repo Settings → Secrets and variables → Actions → **Variables**: add the six `VITE_FIREBASE_*` values from `.env.example`.
3. Push to `main`. App goes live at `https://<user>.github.io/<repo>/`.
4. Firebase → Authentication → Settings → Authorized domains: add `<user>.github.io`.

## Install on phone
- iPhone: open in Safari → Share → Add to Home Screen.
- Android: Chrome → Install app.

## Claude skills included
`.claude/skills`: caveman (terse output, fewer tokens) and ui-ux-pro-max (design data). See `CLAUDE.md`.
