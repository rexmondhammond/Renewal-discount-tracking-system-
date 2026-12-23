# Nationwide Medical Insurance · Renewal discount desk

Corporate renewal discount tracking for actuaries: build a multi-factor rationale per plan (ESS, EXE, PRE, PRP; P to P+5D), route it to the
Actuarial Head and the Chief Actuarial Officer for approval, and analyse discounts over time. Next.js 15 (App Router) + Supabase Auth + Postgres with row-level security.

## Who sees what

| Role | Renewals | Decisions | Team and settings |
|---|---|---|---|
| Actuarial Officer | only those they prepared or worked on | read (their renewals) | own profile |
| Actuarial Head | all | approve up to the configured limit | manage |
| Chief Actuarial Officer | all | final say | manage |

This is enforced by Postgres policies in `supabase/migrations`, not by the page.

## Setup

1. **Database.** In the Supabase SQL editor, run the base schema already in your project, then `supabase/migrations/20261223000000_hosted_auth_rls.sql`.
2. **Auth.** Supabase → Authentication → URL configuration: set *Site URL* to your Vercel URL and add `https://YOUR-APP.vercel.app/auth/callback` (and `http://localhost:3000/auth/callback`) to *Redirect URLs*.
   Optionally turn off *Allow new users to sign up* once your team has accounts (access is by invitation either way).
3. **First login.** The first person to sign in becomes the Chief Actuarial Officer. Do this yourself right after deploying. They then invite everyone else under *Team & settings → Invite an officer*; invited people sign up with that exact email.
4. **Env vars** (Vercel → Project → Settings → Environment Variables): copy `.env.example`. `RESEND_API_KEY` and `EMAIL_FROM` are optional and switch on *Send now* in the email composer.
5. **Run locally:** `npm install && cp .env.example .env.local && npm run dev`.

## Deploy to Vercel

Import this GitHub repo at vercel.com/new. Framework preset: Next.js. Add the env vars above and deploy.

## Layout

- `src/app` pages and routes: login, pending, auth callback and sign-out, email API
- `src/lib/claude-shim.ts` maps the desk engine's document calls onto Supabase tables, always as the signed-in user
- `public/desk` the desk interface (dashboard, drawer editor, timeline, approvals) and sample data
- `supabase/migrations` row-level security and the sign-in link function
