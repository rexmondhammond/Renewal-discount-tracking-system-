-- System administrator role, user activation, last-admin protection.

alter table public.officers add column if not exists active boolean not null default true;
alter table public.officers drop constraint if exists officers_role_check;
alter table public.officers add constraint officers_role_check check (role in ('officer','head','cao','admin'));

-- Deactivated users have no role, so every policy below denies them.
create or replace function private.nmi_role() returns text
language sql stable security definer set search_path = '' as $$
  select o.role from public.officers o where o.auth_uid = (select auth.uid()) and o.active limit 1
$$;
create or replace function private.nmi_officer_id() returns text
language sql stable security definer set search_path = '' as $$
  select id from public.officers where auth_uid = (select auth.uid()) and active limit 1
$$;

create or replace function private.nmi_can_see(p_prepared_by text, p_doc jsonb) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when private.nmi_role() in ('admin','head','cao') then true
    when private.nmi_role() = 'officer' then
      p_prepared_by = private.nmi_officer_id()
      or coalesce(p_doc->'contrib','[]'::jsonb) ? private.nmi_officer_id()
    else false end
$$;

-- Renewals: the administrator can read and manage all records (data management); decisions stay with Heads and the CAO.
drop policy if exists renewals_insert on public.renewals;
drop policy if exists renewals_delete on public.renewals;
create policy renewals_insert on public.renewals for insert to authenticated
  with check (private.nmi_role() in ('admin','head','cao')
    or (private.nmi_role() = 'officer' and prepared_by = private.nmi_officer_id()));
create policy renewals_delete on public.renewals for delete to authenticated
  using (private.nmi_role() in ('admin','head','cao')
    or (private.nmi_role() = 'officer' and prepared_by = private.nmi_officer_id() and status in ('draft','returned')));

drop policy if exists decisions_read on public.decisions;
create policy decisions_read on public.decisions for select to authenticated
  using (private.nmi_role() in ('admin','head','cao')
    or exists (select 1 from public.renewals r where r.id = decisions.renewal_id));
drop policy if exists email_read on public.email_log;
create policy email_read on public.email_log for select to authenticated
  using (private.nmi_role() in ('admin','head','cao')
    or exists (select 1 from public.renewals r where r.id = email_log.renewal_id));

drop policy if exists settings_write on public.app_settings;
create policy settings_write on public.app_settings for all to authenticated
  using (private.nmi_role() in ('admin','head','cao')) with check (private.nmi_role() in ('admin','head','cao'));

-- Only the administrator manages users (roles, activation, invitations, removal)
drop policy if exists officers_write on public.officers;
create policy officers_write on public.officers for all to authenticated
  using (private.nmi_role() = 'admin') with check (private.nmi_role() = 'admin');
drop policy if exists officers_self_update on public.officers;
create policy officers_self_update on public.officers for update to authenticated
  using (auth_uid = (select auth.uid()) and active) with check (auth_uid = (select auth.uid()) and active);

drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated
  using (private.nmi_role() in ('admin','head','cao'));

-- Runs as the caller so trusted functions (claim_officer) are not blocked while API users are.
create or replace function private.guard_officers() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated','anon') and coalesce(private.nmi_role(), '') <> 'admin' then
    if new.role is distinct from old.role or new.auth_uid is distinct from old.auth_uid
       or new.id is distinct from old.id or new.is_sample is distinct from old.is_sample
       or new.active is distinct from old.active then
      raise exception 'Only the system administrator can change roles, logins or activation';
    end if;
  end if;
  return new;
end $$;

-- There must always be one active system administrator with a login
create or replace function private.keep_one_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'admin' and old.active and old.auth_uid is not null
     and (tg_op = 'DELETE' or new.role <> 'admin' or not new.active or new.auth_uid is null)
     and not exists (select 1 from public.officers o where o.role = 'admin' and o.active and o.auth_uid is not null and o.id <> old.id) then
    raise exception 'There must be at least one active system administrator';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists trg_keep_one_admin on public.officers;
create trigger trg_keep_one_admin before update or delete on public.officers
  for each row execute function private.keep_one_admin();

-- First login becomes the system administrator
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
  if not exists (select 1 from public.officers where auth_uid is not null and role = 'admin') then
    nm := coalesce(nullif(trim(p_name), ''), nullif(split_part(mail, '@', 1), ''), 'Administrator');
    insert into public.officers(id, name, role, title, email, auth_uid, active, doc, is_sample)
    values (uid::text, nm, 'admin', 'System Administrator', nullif(mail, ''), uid, true,
            jsonb_build_object('name', nm, 'role', 'admin', 'title', 'System Administrator', 'joined', now()), false)
    returning * into o;
    return to_jsonb(o);
  end if;
  return null;
end $$;
revoke all on function public.claim_officer(text) from public, anon;
grant execute on function public.claim_officer(text) to authenticated;
