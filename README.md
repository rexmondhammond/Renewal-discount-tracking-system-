# Nationwide Medical Insurance · Renewal discount desk

Corporate renewal discount tracking for actuaries: build a multi-factor rationale per plan (ESS, EXE, PRE, PRP; P to P+5D), route it to the
Actuarial Head and the Chief Actuarial Officer for approval, and analyse discounts over time. Next.js 15 (App Router) + Supabase Auth + Postgres with row-level security.

## Who can do what

| Role | Renewals | Decisions | Users and roles | Settings | Audit log |
|---|---|---|---|---|---|
| System Administrator | all (add, edit, delete) | read only | invite, assign roles, activate or deactivate, remove | yes | yes |
| Chief Actuarial Officer | all | final say | no | yes | yes |
| Actuarial Head | all | approve up to the configured limit | no | yes | yes |
| Actuarial Officer | only those they prepared or worked on | read (their renewals) | own profile only | no | no |

The first person to sign in becomes the System Administrator. Deactivated users lose all access immediately. The last active
administrator cannot be demoted, deactivated or removed. All of this is enforced by Postgres policies and triggers in `supabase/migrations`, not by the page.

## Setup

1. **Database.** In the Supabase SQL editor run the files in `supabase/migrations` in order (they are already applied to the project this repo was built against).
2. **Auth.** Supabase → Authentication → URL configuration: set *Site URL* to your Vercel URL and add `https://YOUR-APP.vercel.app/auth/callback` (and `http://localhost:3000/auth/callback`) to *Redirect URLs*.
   Optionally turn off *Allow new users to sign up* once your team has accounts (access is by invitation either way).
3. **First login.** The first person to sign in becomes the System Administrator. Do this yourself right after deploying. They then invite everyone else under *Team & settings → Invite a user*; invited people sign up with that exact email.
4. **Env vars** (Vercel → Project → Settings → Environment Variables): copy `.env.example`. `RESEND_API_KEY` and `EMAIL_FROM` are optional and switch on *Send now* in the email composer.
5. **Run locally:** `npm install && cp .env.example .env.local && npm run dev`.

## Deploy to Vercel

Import this GitHub repo at vercel.com/new. Framework preset: Next.js. Add the env vars above and deploy.

## Layout

- `src/app` pages and routes: login, pending, auth callback and sign-out, email API
- `src/lib/claude-shim.ts` maps the desk engine's document calls onto Supabase tables, always as the signed-in user
- `public/desk` the desk interface (dashboard, drawer editor, timeline, approvals) and sample data
- `supabase/migrations` row-level security and the sign-in link function

## Scale and performance

- Rows load in pages of 1,000, then only changed rows are fetched (`updated_at` cursor). Realtime pushes individual row changes straight into the page.
- The corporate list is paged (50 per page) and the timeline is windowed, so the desk stays fast with thousands of renewals (measured: 5,000 renewals, list opens in about 0.35 s).
- Indexes cover status, officer, start date, company and the contributor list used by row-level security.
- Integrity: status, discount and premium checks; deleting a renewal cascades to its decision and email history.
- `audit_log` records every insert, update and delete on renewals, decisions and officers (visible to Heads and the CAO only).
- `discount_summary_v` gives monthly totals for Power BI or SQL.

## Rationale factors

Officers can cite any number of factors, each with evidence and its share of the discount: loss ratio; morbidity, cost, attendance and
consumption statistics; claim severity, frequency and trend; membership demographics; benefit design; provider network and utilisation;
client relationship, retention, growth, broker negotiation, market dynamics, competitor analysis, regulatory guidance and other.
Each renewal can also record the client's discount request (rate asked, who asked, date, reasons) so the granted rate is compared with it.
