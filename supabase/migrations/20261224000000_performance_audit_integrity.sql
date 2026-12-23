-- Scalability, integrity and audit trail.

-- 1) Indexes for the access paths the desk and row-level security use
create index if not exists renewals_prepared_by_idx on public.renewals (prepared_by);
create index if not exists renewals_status_idx on public.renewals (status);
create index if not exists renewals_start_date_idx on public.renewals (start_date desc);
create index if not exists renewals_updated_at_idx on public.renewals (updated_at desc);
create index if not exists renewals_contrib_gin on public.renewals using gin ((doc->'contrib'));
create index if not exists renewals_company_idx on public.renewals (lower(company));
create index if not exists decisions_updated_at_idx on public.decisions (updated_at desc);
create index if not exists officers_email_idx on public.officers (lower(email));
create index if not exists email_log_renewal_idx on public.email_log (renewal_id, created_at desc);

-- 2) Data integrity
alter table public.renewals drop constraint if exists renewals_status_chk;
alter table public.renewals add constraint renewals_status_chk
  check (status in ('draft','submitted','escalated','approved','rejected','returned')) not valid;
alter table public.renewals drop constraint if exists renewals_discount_chk;
alter table public.renewals add constraint renewals_discount_chk
  check (discount_pct is null or (discount_pct >= 0 and discount_pct <= 100)) not valid;
alter table public.renewals drop constraint if exists renewals_premium_chk;
alter table public.renewals add constraint renewals_premium_chk
  check ((renewal_premium is null or renewal_premium >= 0) and (new_premium is null or new_premium >= 0)) not valid;
alter table public.renewals validate constraint renewals_status_chk;
alter table public.renewals validate constraint renewals_discount_chk;
alter table public.renewals validate constraint renewals_premium_chk;
alter table public.decisions drop constraint if exists decisions_outcome_chk;
alter table public.decisions add constraint decisions_outcome_chk
  check (outcome in ('approved','rejected','returned','escalated','submitted'));

-- 3) Audit trail: who changed what, and when. Readable by Heads and the CAO only.
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid default auth.uid(),
  actor_officer text,
  table_name text not null,
  row_id text,
  action text not null,
  old_row jsonb,
  new_row jsonb
);
create index if not exists audit_log_row_idx on public.audit_log (table_name, row_id, at desc);
create index if not exists audit_log_at_idx on public.audit_log (at desc);
alter table public.audit_log enable row level security;
drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated
  using (private.nmi_role() in ('head','cao'));
revoke insert, update, delete on public.audit_log from anon, authenticated;

create or replace function private.audit_row() returns trigger
language plpgsql security definer set search_path = '' as $$
declare k text := case tg_table_name when 'decisions' then 'renewal_id' else 'id' end; rid text;
begin
  if tg_op = 'DELETE' then rid := to_jsonb(old)->>k; else rid := to_jsonb(new)->>k; end if;
  insert into public.audit_log(actor_officer, table_name, row_id, action, old_row, new_row)
  values (private.nmi_officer_id(), tg_table_name, rid, tg_op,
          case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) - 'doc' end,
          case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) - 'doc' end);
  return null;
end $$;
drop trigger if exists trg_audit_renewals on public.renewals;
create trigger trg_audit_renewals after insert or update or delete on public.renewals for each row execute function private.audit_row();
drop trigger if exists trg_audit_decisions on public.decisions;
create trigger trg_audit_decisions after insert or update or delete on public.decisions for each row execute function private.audit_row();
drop trigger if exists trg_audit_officers on public.officers;
create trigger trg_audit_officers after insert or update or delete on public.officers for each row execute function private.audit_row();

-- 4) Reporting view for analysis tools (respects the caller's row-level security)
create or replace view public.discount_summary_v with (security_invoker = true) as
select date_trunc('month', start_date)::date as renewal_month,
       status, count(*) as renewals,
       sum(renewal_premium) as renewal_premium, sum(new_premium) as new_premium,
       sum(renewal_premium - new_premium) as discount_value,
       round(avg(discount_pct)::numeric, 2) as avg_discount_pct
from public.renewals group by 1, 2;

analyze public.renewals;
