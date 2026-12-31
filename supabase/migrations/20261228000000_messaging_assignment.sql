-- Platform messaging between users, and mail owned by a person (not only by a renewal).
alter table public.email_log
  add column if not exists owner_officer text,
  add column if not exists thread text;
create index if not exists email_log_owner_idx on public.email_log (owner_officer, created_at desc) where owner_officer is not null;
create index if not exists email_log_thread_idx on public.email_log (thread) where thread is not null;

-- Who can read a message: managers, the person it is for, the person who sent it,
-- or anyone who can open the renewal it is about.
drop policy if exists email_read on public.email_log;
create policy email_read on public.email_log for select to authenticated using (
  private.nmi_role() in ('admin','head','cao')
  or owner_officer = private.nmi_officer_id()
  or sent_by = private.nmi_officer_id()
  or (renewal_id is not null and exists (select 1 from public.renewals r where r.id = email_log.renewal_id))
);

-- Who can add one: managers, or an officer recording their own message (about a renewal they can open, or none).
drop policy if exists email_insert on public.email_log;
create policy email_insert on public.email_log for insert to authenticated with check (
  private.nmi_role() in ('admin','head','cao')
  or (sent_by = private.nmi_officer_id()
      and (renewal_id is null or exists (select 1 from public.renewals r where r.id = email_log.renewal_id)))
);

-- Who can mark it read or link it to a renewal they can open.
drop policy if exists email_update on public.email_log;
create policy email_update on public.email_log for update to authenticated
using (
  private.nmi_role() in ('admin','head','cao')
  or owner_officer = private.nmi_officer_id()
  or sent_by = private.nmi_officer_id()
  or (renewal_id is not null and exists (select 1 from public.renewals r where r.id = email_log.renewal_id))
)
with check (
  private.nmi_role() in ('admin','head','cao')
  or ((owner_officer = private.nmi_officer_id() or sent_by = private.nmi_officer_id()
       or renewal_id is not null)
      and (renewal_id is null or exists (select 1 from public.renewals r where r.id = email_log.renewal_id)))
);
