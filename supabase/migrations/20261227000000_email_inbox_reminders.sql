-- Email in the system: sent and received mail threaded by renewal, plus de-duplicated reminders.

alter table public.email_log
  add column if not exists direction text not null default 'out',
  add column if not exists from_addr text,
  add column if not exists cc_addr text,
  add column if not exists message_id text,
  add column if not exists provider_id text,
  add column if not exists read_at timestamptz;
alter table public.email_log drop constraint if exists email_log_direction_chk;
alter table public.email_log add constraint email_log_direction_chk check (direction in ('out','in'));
create unique index if not exists email_log_provider_uidx on public.email_log (provider_id) where provider_id is not null;
create index if not exists email_log_dir_idx on public.email_log (direction, created_at desc);
create index if not exists email_log_unread_idx on public.email_log (created_at desc) where direction = 'in' and read_at is null;

-- Only people who can see a renewal may log mail against it. Unlinked incoming mail is for the administrator, Heads and the CAO.
drop policy if exists email_insert on public.email_log;
create policy email_insert on public.email_log for insert to authenticated
  with check (private.nmi_role() in ('admin','head','cao')
    or (private.nmi_role() = 'officer' and exists (select 1 from public.renewals r where r.id = email_log.renewal_id)));
drop policy if exists email_update on public.email_log;
create policy email_update on public.email_log for update to authenticated
  using (private.nmi_role() in ('admin','head','cao')
    or exists (select 1 from public.renewals r where r.id = email_log.renewal_id))
  with check (private.nmi_role() in ('admin','head','cao')
    or exists (select 1 from public.renewals r where r.id = email_log.renewal_id));

-- Reminders already sent (written only by the server with the service key)
create table if not exists public.reminder_log (
  id bigint generated always as identity primary key,
  renewal_id text not null references public.renewals(id) on delete cascade,
  kind text not null,
  to_addr text not null,
  sent_on date not null default current_date,
  unique (renewal_id, kind, to_addr, sent_on)
);
alter table public.reminder_log enable row level security;
revoke all on public.reminder_log from anon, authenticated;

alter publication supabase_realtime add table public.email_log;
