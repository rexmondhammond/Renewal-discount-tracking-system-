-- Hosted version: sign-in linked to officers, and row-level security per officer.
-- Review before running. Apply with the Supabase SQL editor or `supabase db push`.

-- Helpers (private schema, not exposed through the API)
create or replace function private.nmi_officer_id() returns text
language sql stable security definer set search_path = '' as $$
  select id from public.officers where auth_uid = (select auth.uid()) limit 1
$$;
revoke all on function private.nmi_officer_id() from public, anon;
grant execute on function private.nmi_officer_id() to authenticated;

create or replace function private.nmi_can_see(p_prepared_by text, p_doc jsonb) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when private.nmi_role() in ('head','cao') then true
    when private.nmi_role() = 'officer' then
      p_prepared_by = private.nmi_officer_id()
      or coalesce(p_doc->'contrib','[]'::jsonb) ? private.nmi_officer_id()
    else false end
$$;
revoke all on function private.nmi_can_see(text, jsonb) from public, anon;
grant execute on function private.nmi_can_see(text, jsonb) to authenticated;

-- Deleting a renewal removes its decision and email history
alter table public.decisions drop constraint if exists decisions_renewal_id_fkey;
alter table public.decisions add constraint decisions_renewal_id_fkey
  foreign key (renewal_id) references public.renewals(id) on delete cascade;
alter table public.email_log drop constraint if exists email_log_renewal_id_fkey;
alter table public.email_log add constraint email_log_renewal_id_fkey
  foreign key (renewal_id) references public.renewals(id) on delete cascade;

-- Renewals: officers see and edit only what they prepared or worked on. Heads and the CAO see everything.
drop policy if exists renewals_read on public.renewals;
drop policy if exists renewals_insert on public.renewals;
drop policy if exists renewals_update on public.renewals;
drop policy if exists renewals_delete on public.renewals;
create policy renewals_read on public.renewals for select to authenticated
  using (private.nmi_can_see(prepared_by, doc));
create policy renewals_insert on public.renewals for insert to authenticated
  with check (private.nmi_role() in ('head','cao')
    or (private.nmi_role() = 'officer' and prepared_by = private.nmi_officer_id()));
create policy renewals_update on public.renewals for update to authenticated
  using (private.nmi_can_see(prepared_by, doc))
  with check (private.nmi_can_see(prepared_by, doc));
create policy renewals_delete on public.renewals for delete to authenticated
  using (private.nmi_role() in ('head','cao')
    or (private.nmi_role() = 'officer' and prepared_by = private.nmi_officer_id() and status in ('draft','returned')));

-- Decisions and email history follow the renewal's visibility; only Heads and the CAO write decisions
drop policy if exists decisions_read on public.decisions;
create policy decisions_read on public.decisions for select to authenticated
  using (private.nmi_role() in ('head','cao')
    or exists (select 1 from public.renewals r where r.id = decisions.renewal_id));
drop policy if exists email_read on public.email_log;
create policy email_read on public.email_log for select to authenticated
  using (private.nmi_role() in ('head','cao')
    or exists (select 1 from public.renewals r where r.id = email_log.renewal_id));

-- Officers: everyone on the team can read the roster (names appear on renewals); Heads/CAO manage it.
-- Each person may edit their own profile, but never their role or login.
drop policy if exists officers_self_update on public.officers;
create policy officers_self_update on public.officers for update to authenticated
  using (auth_uid = (select auth.uid())) with check (auth_uid = (select auth.uid()));

create or replace function private.guard_officers() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(private.nmi_role(), '') not in ('head','cao') then
    if new.role is distinct from old.role or new.auth_uid is distinct from old.auth_uid
       or new.id is distinct from old.id or new.is_sample is distinct from old.is_sample then
      raise exception 'Only the Actuarial Head or CAO can change roles or logins';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_guard_officers on public.officers;
create trigger trg_guard_officers before update on public.officers
  for each row execute function private.guard_officers();

-- Officers cannot reassign a renewal
create or replace function private.guard_renewals() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if private.nmi_role() = 'officer' and new.prepared_by is distinct from old.prepared_by then
    raise exception 'Only the Actuarial Head or CAO can reassign a renewal';
  end if;
  return new;
end $$;
drop trigger if exists trg_guard_renewals on public.renewals;
create trigger trg_guard_renewals before update on public.renewals
  for each row execute function private.guard_renewals();

-- Links a login to an officer record. Order of checks:
-- 1) already linked, 2) invited by email, 3) one-time bootstrap: the very first login becomes the CAO.
-- After a Head or CAO has a login, strangers get nothing (returns null).
create or replace function public.claim_officer(p_name text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  mail text := lower(coalesce(auth.jwt()->>'email',''));
  o public.officers;
  nm text;
begin
  if uid is null then return null; end if;
  select * into o from public.officers where auth_uid = uid;
  if found then return to_jsonb(o); end if;
  if mail <> '' then
    update public.officers set auth_uid = uid, updated_at = now()
      where lower(email) = mail and auth_uid is null and coalesce(is_sample, false) = false
      returning * into o;
    if found then return to_jsonb(o); end if;
  end if;
  if not exists (select 1 from public.officers where auth_uid is not null and role in ('head','cao')) then
    nm := coalesce(nullif(trim(p_name), ''), nullif(split_part(mail, '@', 1), ''), 'Administrator');
    insert into public.officers(id, name, role, title, email, auth_uid, doc, is_sample)
    values (uid::text, nm, 'cao', 'Chief Actuarial Officer', nullif(mail, ''), uid,
            jsonb_build_object('name', nm, 'role', 'cao', 'title', 'Chief Actuarial Officer', 'joined', now()), false)
    returning * into o;
    return to_jsonb(o);
  end if;
  return null;
end $$;
revoke all on function public.claim_officer(text) from public, anon;
grant execute on function public.claim_officer(text) to authenticated;

-- Live updates in the desk
alter publication supabase_realtime add table public.renewals, public.decisions, public.officers, public.app_settings;
