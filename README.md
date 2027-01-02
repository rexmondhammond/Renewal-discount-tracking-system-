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


## Email (send, receive, reminders)

1. **Sending** – set `RESEND_API_KEY` and `EMAIL_FROM` (a sender verified in Resend). *Send now* then works in the composer. Subjects are tagged `[RENEWAL-ID]` so replies can be matched.
2. **Receiving** – in Resend → Emails → Receiving, use your `<id>.resend.app` address (no DNS) or add an MX record for your domain. Set `INBOUND_ADDRESS` to that address (it becomes the Reply-To). Add a webhook for the `email.received` event pointing to `https://YOUR-URL/api/inbound-email`, and put its signing secret in `RESEND_WEBHOOK_SECRET`. Set `SUPABASE_SERVICE_ROLE_KEY` (Supabase → Project Settings → API keys, the secret key; server only). Replies appear in **Inbox** and on the renewal's Emails card. The Inbox also has *Log a received email* for mail that reaches a normal mailbox.
3. **Reminders** – set `CRON_SECRET`. `vercel.json` runs `/api/cron/reminders` on weekdays at 07:00 UTC: officers get renewals starting within 14 days, Heads and the CAO get renewals waiting for a decision. Each reminder is sent once per day (`reminder_log`).

Run `supabase/migrations/20261227000000_email_inbox_reminders.sql` (already applied to the hosted project).


## Desk features added later

- **Bulk actions** on the Corporate list: tick rows (or the header box for the page), then export, reassign or delete. Reassign and delete are for Heads, the CAO and the administrator. Deletes show an Undo for 9 seconds.
- **Discount guide** on each renewal: a suggested ceiling per plan from its loss ratio and the target in Team & settings (10% / 6% / 3% / 0%). A rate above it is allowed but flagged, and the "Above discount guide" smart view lists those renewals.
- **Saved views**: save the current filters under a name; they are kept per person in the browser.

## User guide

`docs/USER_GUIDE.md` has a quick start for each role (officer, head, CAO, administrator) and the full guide. The same text shows inside the desk under **Help & guide** (with search, contacts and a problem-report button) and, before sign-in, at `/help`. The source is `_src/guide_content.py` in the author's working copy; edit `src/lib/guide.json` and `public/desk/desk.js` (the `GUIDE` constant) to change it in the repo.

## Premium rules and the renewal report

- **Premium for every cover type.** Each plan carries its own current and renewal premium per household for P, P+1D ... P+5D, not one premium for the company.
- **Rules, checked live in the drawer and on Submit:** a renewal premium is maintained or increased, never reduced; within a plan the premium rises from P to P+5D; for each cover type it rises from Essential to Executive to Premier to Premier Plus. Offending inputs turn red and Submit is blocked until fixed. The rules are enforced in the app, not by a database trigger.
- **Renewal report** (Tools, then Renewal report): per plan and cover type, households, members, current, renewal and new premium per household, change %, line totals, plan totals and a company summary. Print or save as PDF, download CSV, or copy as text.
- **Premium schedule:** tick rows on the Corporate list and press Premium schedule for one CSV with a row per company, plan and cover type.
- The renewal and new-premium emails to the client and the approval memo list the premium for every cover type.

## Loss ratio by cover type

Each plan has a loss ratio for P, P+1D ... P+5D as well as the plan loss ratio, stored on the renewal. The editor shows each cover type's share of households and its distance from the plan figure, and can set the plan loss ratio from the cover types (weighted by premium). Overview has a plan-by-cover-type heatmap. The renewal report, premium schedule CSV and internal approval memo include the figures; client emails do not.

## Analytics and pipeline

- **Pipeline board:** corporate renewals as cards by stage, soonest first, with stage totals and a 14-day warning.
- **Premium waterfall:** current premium, rate increase, renewal premium, discounts and new premium for the book in view.
- **Sector and plan heatmap:** premium-weighted discount rate by sector and plan.
- **Peer benchmark:** on each renewal, how its discount and rate change compare with similar renewals.

## Workflow, assignment and messaging

- **Renewal workflow card** on every renewal: current policy, loss experience evaluated and renewal premium set, renewal premium sent to the client, client discount request, officer assigned, decision, new premium sent to the client.
- **Assignment** is for Actuarial Heads and the CAO (renewal drawer, or bulk from the Corporate list). The officer is emailed and notified in the bell. The *Awaiting an officer* smart view lists unassigned renewals.
- **Client contact** (name and email) is saved on the renewal. Mail from that address is filed on the renewal automatically; *Record as discount request* in the Inbox turns an email into a recorded request.
- **Messages between users**: Inbox, *New message*. Colleagues get it by email and in their own Inbox. Reply threads use a `[T-xxxxxx]` tag in the subject.
- Run `supabase/migrations/20261228000000_messaging_assignment.sql` (already applied to the hosted project).
- `_src/make_logo.py` rebuilds `public/brand/*` from the logo screenshot.

## Email with a personal mailbox (Gmail and similar)

Set `SMTP_USER` (the address), `SMTP_PASS` (a Gmail App password), `EMAIL_FROM`, `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` in Vercel. No Resend account is needed. Sending uses the mailbox's own mail server. Replies are read back by looking at the mailbox (IMAP) every two minutes while the desk is open, from the **Check for new mail** button, and in the daily reminder run. Only replies that carry a renewal or message tag, answer a message sent from the desk, or come from a saved client contact are stored; all other mail is left untouched. Resend (option 2 in `.env.example`) still works if `SMTP_USER` is empty.
