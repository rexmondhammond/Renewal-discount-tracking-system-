# Renewal discount desk: user guide

Nationwide Medical Insurance. The same guide is inside the desk under Help & guide, and at `/help` before you sign in.

## Quick start by role

### Actuarial Officer

You prepare renewals and build the case for each discount. You see and edit the renewals you prepared or worked on.

1. Open Corporate and press + New corporate renewal. Enter the company name, ID, sector and the date the new policy period starts. The end date is filled in for you, one year later.
2. For each plan the client has (ESS, EXE, PRE, PRP), enter the number of members and the current and renewal premium per household for each cover type, from P to P+5D.
3. Enter the loss ratio for each plan. The overall company loss ratio is worked out for you, weighted by premium.
4. Set the discount rate for each plan. The discount is taken off the renewal premium to give the new premium the client pays.
5. Tick every reason behind the discount, such as loss ratio, morbidity or competitor analysis. For each one, write the evidence and give its share of the discount in percentage points. The shares must add up to the discount.
6. Check the Ready to submit list at the top. When every point is ticked, submit the renewal for approval.
7. When the Actuarial Head or the CAO assigns a discount request to you, you get an email and a bell notice. Watch the bell and your Inbox. If your Head returns the renewal, read the note, fix it and submit again.

### Actuarial Head

You review discounts from your officers and approve them up to your authority limit, which the administrator sets in Team & settings (10% by default). You see every renewal.

1. Open Approvals. Renewals waiting for you are listed with the discount, the rationale and who worked on them.
2. Open a renewal. Read the factors, the evidence and the Discount guide, which compares each plan rate with the plan loss ratio.
3. Choose Approve, Return for rework (add a note so the officer knows what to fix), Reject, or Send to the CAO.
4. A renewal whose highest plan rate is above your limit must go to the Chief Actuarial Officer. It is marked Needs CAO.
5. Use Overview and the smart views to see what is due in 30 days and what is above the discount guide.
6. Assign an Actuarial Officer to each discount request: open the renewal and use Assign in the Renewal workflow card. The Awaiting an officer view lists renewals with no officer yet.
7. You can assign or delete renewals in bulk from the Corporate list, and Undo brings a delete back for a few seconds.

### Chief Actuarial Officer

Your decision is final. Renewals above the Head's limit arrive with you, and Heads can send you any renewal they want advice on.

1. Open Approvals and look for renewals marked With CAO.
2. Read the rationale, the evidence behind each factor and the client request, if there is one.
3. Approve, return or reject, and always add a note. Officers and Heads see your note on the renewal.
4. Use Overview to compare discounts with loss ratios across the portfolio, and the Audit log to see who changed what.
5. You see every renewal. You can assign an Actuarial Officer to a discount request from the Renewal workflow card, or from the Corporate list for several at once.

### System Administrator

You run the system: who can sign in, what role they have, and the settings. You manage users and data but you do not approve discounts.

1. The first person to sign in becomes the System Administrator, so sign in first after the system goes live.
2. Open Team & settings, then Invite a user. Enter the name, the exact work email and a role. The person creates an account with that same email and is linked automatically.
3. Change a role with Change role on the person's card. Deactivate someone to cut off access at once, or remove them from the team.
4. Set the Head approval limit and the loss ratio target in Team & settings.
5. Use Load sample data to try the desk, and Remove sample data before real work starts.
6. Open the Audit log to see every addition, change and deletion, and who did it.
7. Set up Email in Vercel so Send now, replies and daily reminders work. The README lists the settings.

## Guide

### Getting started

Open the address your administrator gave you. Choose Create account the first time, using the same email the administrator invited. Confirm your email, then sign in. If you forget your password, use the Email link tab on the sign-in page.

If you see a page saying you have not been added to the team, the administrator has to invite your email first. If it says your account is inactive, the administrator has to reactivate it.

The sidebar has Overview, Timeline, Corporate, Approvals, Inbox, Activity, Team & settings, Audit log and this guide. Smart views under it open the Corporate list already filtered.

### How a renewal flows

1. Current policy. A policy lasts one year. While it is active, the premium the client pays is the current premium.
2. Evaluation. When the policy reaches its expiry date, the loss experience of the corporate group is evaluated and a renewal premium is set for each plan for the next policy period.
3. Renewal premium sent. The renewal premium is sent to the corporate group. Use Tools, Email, Renewal premium to client.
4. Discount request. The group asks for a discount at a particular rate. Record the rate, who asked and their reasons in the Client discount request card, or press Record as discount request on the client's email in the Inbox.
5. Assignment. The Actuarial Head or the Chief Actuarial Officer assigns an Actuarial Officer to work on the request. The officer is emailed and sees it in the bell.
6. Decision. The officer sets the discount and its reasons and submits it. The Head or the CAO approves, returns or rejects it. An approved discount is applied on the renewal premium.
7. New premium sent. The new premium, which is the renewal premium minus the discount, is sent to the client for the new policy period. Use Tools, Email, New premium to client.

Every renewal shows this as the Renewal workflow card, so you can see which step it is on.

### Assigning an officer (Heads and the CAO)

1. Open the renewal and find the Renewal workflow card.
2. At Officer assigned, choose an Actuarial Officer and press Assign (or Reassign).
3. The officer is emailed, gets a bell notice, and can now open and edit the renewal. The Activity page records who assigned whom.
4. To assign several renewals at once, tick them on the Corporate list and use Assign in the bar that appears.

The Awaiting an officer view in the sidebar lists renewals that have no Actuarial Officer yet. Only Actuarial Heads and the CAO can assign work. The administrator manages users but does not assign work.

### Creating a renewal

1. Go to Corporate and press + New corporate renewal.
2. Enter the company name, company ID, sector and the start date of the new policy period. A policy always lasts one year: a start on 1 January ends on 31 December, and a start on 2 March ends on 1 March.
3. Add the plans the company has. Each plan has a principal member plus up to five dependants, shown as P, P+1D, P+2D up to P+5D.
4. Enter the number of members and the premium per household for each cover type.
5. Save. A new renewal starts as a draft. If you close the window by mistake, your unsaved draft comes back.

To start next year's renewal from an existing one, open it and use Tools, then Renew for next year. The plans and members carry over, the new premium becomes the current premium, and the renewal premium and rationale start blank.

### Current, renewal and new premium

Current premium is what the client pays now for the existing cover.

Renewal premium is the premium decided for the next policy period, from loss ratios, membership statistics and similar factors, before any discount.

New premium is what the client will pay for the next policy period: the renewal premium minus the discount. The drawer also shows the change at renewal and the new premium against the current premium.

Every plan has its own premium for every cover type: P, P+1D, P+2D up to P+5D. Enter the current and renewal premium per household for each one.

Premium rules: a renewal premium is maintained or increased, never reduced. Within a plan the premium rises from P to P+5D, and for each cover type it rises from Essential to Executive to Premier to Premier Plus. The drawer marks any premium that breaks a rule and Submit stays blocked until it is fixed.

On a corporate renewal, open Tools and press Renewal report. It lists the premium for every cover type under each plan, with totals, and you can print it, save it as a PDF, download it as a CSV or copy it as text. On the Corporate list, tick rows and press Premium schedule for one spreadsheet covering many companies.

Loss ratio is entered for the plan and for every cover type from P to P+5D. The table shows each cover type's share of households and how far its loss ratio sits from the plan's, because experience and the reasons for a discount change with family size. Small memberships move a lot with one large claim, so read them with care. Plan loss ratio from cover types sets the plan figure from the cover types, weighted by premium. The Overview has a heatmap of loss ratio by plan and cover type, and the renewal report and approval memo show the figures. They are left out of the emails to the client.

### Setting the discount and the reasons

1. Enter a discount rate for each plan. The overall discount is the value of all plan discounts as a percentage of the renewal premium.
2. Under Rationale, tick every factor that supports the discount. There are 19, in three groups: Experience and statistics, Membership and benefits, and Commercial and market.
3. For each ticked factor, write the evidence. The grey example text suggests what to cite, for instance top diagnoses and admissions per 1,000 members for morbidity.
4. Give each factor its share of the discount in percentage points. The shares must add up to the discount, within 0.5 points. The live check under the factors shows whether they match.
5. Use Set every plan to X% if the same rate applies to all plans.

Several factors can support one discount. For example 5.6 + 5.7 + 3.7 gives a 15.0% discount.

### Loss ratio and the discount guide

Every plan has its own loss ratio, and each company has an overall loss ratio that is the average of its plan loss ratios, weighted by premium. The loss ratio target is set in Team & settings and is 75% by default.

The Discount guide card on each renewal suggests a ceiling for each plan from its loss ratio. It is 10% when the loss ratio is at least 15 points under the target, 6% when 5 to 15 points under, 3% up to the target, and none above it.

A rate above the guide is allowed but is flagged, and it needs a stronger rationale. The Above discount guide view in the sidebar lists these renewals.

### Submitting and approval

1. The Ready to submit list at the top of an editable renewal shows what is still missing, such as a loss ratio on a plan or a current premium for a cover type.
2. When it is complete, submit the renewal. It then waits for the Actuarial Head.
3. The Head approves up to the approval limit. A higher rate goes to the Chief Actuarial Officer.
4. A returned renewal comes back to the officer with a note. Fix it and submit again.
5. Once approved, a renewal is locked. Only an approver can reopen it.

Every renewal shows who prepared it, who else worked on it, who last edited it and who decided. The Activity page lists recent changes across all renewals.

### Client discount requests

When a client asks for a discount, record the rate they asked for, who asked, the date and their reasons in the Client discount request card. The page then compares the request with what is granted, for example: the client asked for 15.0%, this renewal grants 1.0%.

The Client requests open view in the sidebar lists requests that are not yet approved.

### Email and the Inbox

On a renewal, open Tools, then Email. Choose a template for the Head, the CAO, the officer or the client, check the text, and press Send now. If Send now is not available, use Copy email or Open in email app, then Mark as sent so the history is recorded.

If your administrator connected a mailbox, press Check for new mail in the Inbox to look for replies at once. The desk also checks every two minutes while it is open. Replies are filed on the renewal's Emails card and in the Inbox. Mail that cannot be matched to a renewal appears under Not linked, where the administrator, Heads and the CAO can link it. Use Log a received email for mail that arrived in a normal mailbox.

Add your work email to your profile so the To line fills in for others.

To write to a colleague or a client contact about anything, press New message in the Inbox (or choose New message in the search box). Pick recipients from the list, add any other addresses, and optionally name the renewal it is about. Colleagues who use the desk get it in their Inbox as well as by email, and their replies come back to your Inbox.

Save the client's contact name and email on the renewal. Their emails to you are then filed on that renewal automatically, even when they start a new message.

### Finding things

Press Ctrl K (Cmd K on a Mac) or / to search renewals, officers and pages from anywhere. Press ? for shortcuts.

The Corporate list has filters for plan, status, officer, renewal date, discount band, loss ratio and rationale factor. Smart views under the sidebar open common filters with live counts.

Press Save view to keep the current filters under a name. Saved views stay in your browser.

Timeline shows policies in the order they start. The bell lists what needs your attention.

### Bulk actions, undo and exports

On the Corporate list, tick rows, or the box in the header for the whole page. A bar appears with Export selected, Reassign, Delete and Clear. Reassign and Delete are for Heads, the CAO and the administrator.

After a delete, press Undo within about nine seconds to bring the renewals back.

Export CSV saves the list as a spreadsheet file. On a renewal, Tools has Copy approval memo and Print or save as PDF.

### The Overview dashboard

Overview shows KPIs, charts and insight cards for the discounts awarded, with filters. It updates by itself as people save, so you do not need to refresh.

The charts include discount by factor, loss ratio by plan, and discount against loss ratio. The insight cards point out things to look at, such as discounts on loss ratios above target.

From current premium to new premium is a waterfall for the premium book: the current premium, the rate increase at renewal, the renewal premium, the discounts given, and the new premium. Discount by sector and plan is a heatmap of the premium-weighted discount rate, so you can see where discounts are concentrated.

Pipeline (under Renewals) shows every corporate renewal as a card in a column for its stage: Draft, With Actuarial Head, With CAO, Returned, Approved and Rejected. Cards are sorted by start date, amber cards start within 14 days, and the filters above the board apply. Click a card to open the renewal.

On every renewal, the Peer benchmark card compares the discount with the average and range for other renewals in the same sector, or the whole portfolio when the sector has fewer than three others, and compares the renewal premium change with theirs. It updates as you type.

### Team, roles and settings

Team & settings lists the people by role: System Administrator, Chief Actuarial Officer, Actuarial Head and Actuarial Officer. The administrator invites people, changes roles, deactivates or removes them. A deactivated person loses access at once, and their name stays on past work.

The last active administrator cannot be demoted, deactivated or removed.

Officers see only renewals they prepared or worked on. Heads, the CAO and the administrator see all of them.

### Glossary

ESS, EXE, PRE, PRP: the plans Essential, Executive, Premier and Premier Plus.

P and P+nD: a principal member alone, or with 1 to 5 dependants.

Loss ratio: claims incurred as a share of premium.

Discount rate: the percentage taken off the renewal premium.

Effective discount: the discount value across all plans as a share of the total renewal premium.

Rationale: the reasons and evidence behind a discount, with each reason's share of the rate.

### Questions and fixes

I cannot see a renewal. Officers see only the renewals they prepared or worked on. Ask your Head or the administrator to reassign it to you.

I cannot approve. Approving needs a Head or CAO role. The administrator cannot approve.

I cannot submit. Open the Ready to submit list: it names what is missing. The factor shares must also add up to the discount.

Send now is missing or fails. Email may not be set up yet. Use Copy email, and tell the administrator.

The page looks stuck or blank. Refresh the page. If it stays blank, tell the administrator.

I forgot my password. On the sign-in page choose the Email link tab and ask for a sign-in link.

## Getting more help

Ask the system administrator for sign-in, access and role problems, and your Actuarial Head for questions about approvals. In the desk, Help & guide has a *Report a problem by email* button that fills in your name, role, page and browser.
