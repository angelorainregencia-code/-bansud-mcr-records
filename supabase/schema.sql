-- =====================================================================
-- Bansud MCR Death Records: Supabase schema
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run once on a fresh project. (To start over, delete the tables first.)
--
-- BEFORE you run it: Authentication > Providers > Email: turn OFF "Allow new users
-- to sign up". Staff accounts are created by the admin (Authentication > Users > Add user).
-- =====================================================================

create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------
-- 1. PROFILES  (one row per login; holds the role)
-- ---------------------------------------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  username   text unique,
  full_name  text not null default '',
  role       text not null default 'pending' check (role in ('pending','mcr','mho','admin')),
  phone      text,
  active     boolean not null default false,
  created_at timestamptz not null default now()
);

-- new login -> profile with NO access until an admin sets role + active
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, full_name)
  values (new.id, split_part(new.email, '@', 1), coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- role of the signed-in user ('mcr' | 'mho' | 'admin'), or null if not active staff
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and active and role <> 'pending'
$$;

create or replace function public.my_name() returns text
language sql stable security definer set search_path = public as $$
  select coalesce(nullif(full_name, ''), username, 'unknown') from public.profiles where id = auth.uid()
$$;

-- ---------------------------------------------------------------------
-- 2. CASES  (one row per death record / paper folder)
-- ---------------------------------------------------------------------
create table public.tracking_counters (
  year int primary key,
  n    int not null default 0
);

create table public.cases (
  id          uuid primary key default gen_random_uuid(),
  tracking_id text unique not null default '',            -- filled by trigger: BSD-DR-2026-00001
  status      text not null default 'INTAKE_LOGGED' check (status in
                ('INTAKE_LOGGED','PENDING_MHO_REVIEW','MHO_VERIFIED','RETURNED_TO_MCR','REGISTERED_AND_ARCHIVED')),
  created_at  timestamptz not null default now(),
  created_by  uuid references public.profiles(id) default auth.uid(),
  legacy      boolean not null default false,              -- past record encoded from paper
  sample      boolean not null default false,

  -- deceased
  d_name      text not null,
  d_sex       text check (d_sex in ('Male','Female')),
  d_age       text,
  d_civil     text,
  d_dod       date not null,                               -- date of death
  d_tod       time,
  d_place     text,
  d_barangay  text,
  d_cause     text,

  -- family representative (SMS contact)
  r_name      text,
  r_rel       text,
  r_contact   text,

  -- MHO step
  mho_officer  text,
  mho_decision text check (mho_decision in ('verified','returned')),
  mho_notes    text,
  mho_ts       timestamptz,

  -- MCR registration step
  lcr_no        text,
  reg_registrar text,
  reg_ts        timestamptz,
  reg_date      date,
  reg_notes     text,

  sent_at     timestamptz,
  verified_at timestamptz,
  reg_at      timestamptz,

  constraint reg_date_not_before_death check (reg_date is null or reg_date >= d_dod)
);

-- registry numbers must be unique
create unique index cases_lcr_no_uniq on public.cases (lower(lcr_no)) where lcr_no is not null;
-- search speed
create index cases_name_trgm   on public.cases using gin (d_name gin_trgm_ops);
create index cases_cause_trgm  on public.cases using gin (d_cause gin_trgm_ops);
create index cases_dod_idx     on public.cases (d_dod);
create index cases_barangay_ix on public.cases (d_barangay);
create index cases_status_idx  on public.cases (status);

-- tracking ID generator
create or replace function public.next_tracking() returns text
language plpgsql security definer set search_path = public as $$
declare y int := extract(year from now() at time zone 'Asia/Manila')::int; k int;
begin
  insert into public.tracking_counters (year, n) values (y, 1)
  on conflict (year) do update set n = public.tracking_counters.n + 1
  returning n into k;
  return 'BSD-DR-' || y || '-' || lpad(k::text, 5, '0');
end $$;

create or replace function public.cases_set_tracking() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.tracking_id is null or new.tracking_id = '' then new.tracking_id := public.next_tracking(); end if;
  return new;
end $$;

create trigger cases_before_insert before insert on public.cases
  for each row execute function public.cases_set_tracking();

-- ---------------------------------------------------------------------
-- 3. AUDIT TRAIL, SCANS, SMS
-- ---------------------------------------------------------------------
create table public.case_events (
  id      bigint generated always as identity primary key,
  case_id uuid not null references public.cases(id) on delete cascade,
  ts      timestamptz not null default now(),
  by_user uuid default auth.uid(),
  by_name text,
  action  text not null,
  note    text
);
create index case_events_case_idx on public.case_events (case_id, ts);

create table public.documents (            -- scans of signed certificates; file lives in Storage bucket "scans"
  id           uuid primary key default gen_random_uuid(),
  case_id      uuid not null references public.cases(id) on delete cascade,
  kind         text,
  file_name    text not null,
  size_bytes   bigint,
  mime         text,
  storage_path text not null,
  uploaded_by  uuid default auth.uid(),
  created_at   timestamptz not null default now()
);
create index documents_case_idx on public.documents (case_id);

create table public.sms_log (              -- an Edge Function sends 'queued' rows through Semaphore
  id         bigint generated always as identity primary key,
  case_id    uuid references public.cases(id) on delete set null,
  created_at timestamptz not null default now(),
  to_number  text not null,
  body       text not null,                -- never contains cause of death
  status     text not null default 'queued' check (status in ('queued','sent','failed')),
  error      text,
  sent_at    timestamptz
);
create index sms_log_status_idx on public.sms_log (status);

create or replace function public.log_event(p_case uuid, p_action text, p_note text default null) returns void
language sql security definer set search_path = public as $$
  insert into public.case_events (case_id, by_name, action, note) values (p_case, public.my_name(), p_action, p_note);
$$;

create or replace function public.queue_sms(p_case uuid, p_text text) returns void
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  select r_contact into c from public.cases where id = p_case;
  if c is not null and c <> '' then
    insert into public.sms_log (case_id, to_number, body) values (p_case, c, p_text);
  end if;
end $$;

-- log + SMS when a case is first created
create or replace function public.cases_after_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.legacy then
    perform public.log_event(new.id, 'Past record encoded', new.tracking_id);
  else
    perform public.log_event(new.id, 'Intake logged', new.tracking_id);
    perform public.queue_sms(new.id, 'Bansud MCR: the death record ' || new.tracking_id ||
      ' was received. We will text you when it is verified.');
  end if;
  return new;
end $$;

create trigger cases_after_insert after insert on public.cases
  for each row execute function public.cases_after_insert();

-- ---------------------------------------------------------------------
-- 4. WORKFLOW FUNCTIONS  (the ONLY way to change status; rules enforced here)
-- ---------------------------------------------------------------------
-- MCR hands the folder to the MHO
create or replace function public.send_to_mho(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c public.cases;
begin
  if public.my_role() not in ('mcr','admin') then raise exception 'Only the MCR can hand over a folder.'; end if;
  select * into c from public.cases where id = p_id for update;
  if not found then raise exception 'Case not found.'; end if;
  if c.status not in ('INTAKE_LOGGED','RETURNED_TO_MCR') then
    raise exception 'This case is % and cannot be handed over.', c.status;
  end if;
  update public.cases set status = 'PENDING_MHO_REVIEW', sent_at = now(), verified_at = null,
    mho_decision = null, mho_officer = null, mho_notes = null, mho_ts = null where id = p_id;
  perform public.log_event(p_id, 'Handed to MHO', null);
end $$;

-- MHO: p_decision = 'verify' or 'return'
create or replace function public.mho_decide(p_id uuid, p_decision text, p_notes text default null, p_signed boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare c public.cases;
begin
  if public.my_role() not in ('mho','admin') then raise exception 'Only the MHO can review.'; end if;
  select * into c from public.cases where id = p_id for update;
  if not found then raise exception 'Case not found.'; end if;
  if c.status <> 'PENDING_MHO_REVIEW' then raise exception 'This case is not waiting for MHO review (%).', c.status; end if;

  if p_decision = 'verify' then
    if not coalesce(p_signed, false) then raise exception 'Confirm that the paper certificate is signed first.'; end if;
    update public.cases set status = 'MHO_VERIFIED', mho_decision = 'verified', mho_officer = public.my_name(),
      mho_notes = p_notes, mho_ts = now(), verified_at = now() where id = p_id;
    perform public.log_event(p_id, 'MHO verified', p_notes);
    perform public.queue_sms(p_id, 'Bansud MCR: the death record ' || c.tracking_id ||
      ' was verified by the Municipal Health Office. It is now with the Civil Registrar.');
  elsif p_decision = 'return' then
    if coalesce(btrim(p_notes), '') = '' then raise exception 'Write a note explaining what to fix.'; end if;
    update public.cases set status = 'RETURNED_TO_MCR', mho_decision = 'returned', mho_officer = public.my_name(),
      mho_notes = p_notes, mho_ts = now() where id = p_id;
    perform public.log_event(p_id, 'MHO returned to MCR', p_notes);
  else
    raise exception 'Decision must be verify or return.';
  end if;
end $$;

-- MCR registers and archives
create or replace function public.mcr_register(p_id uuid, p_lcr_no text, p_reg_date date, p_notes text default null, p_signed boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare c public.cases;
begin
  if public.my_role() not in ('mcr','admin') then raise exception 'Only the MCR can register.'; end if;
  select * into c from public.cases where id = p_id for update;
  if not found then raise exception 'Case not found.'; end if;
  if c.status <> 'MHO_VERIFIED' then raise exception 'The MHO must verify this case first (now: %).', c.status; end if;
  if not coalesce(p_signed, false) then raise exception 'Confirm the paper is signed and entered in the registry book.'; end if;
  if coalesce(btrim(p_lcr_no), '') = '' then raise exception 'Registry number is required.'; end if;
  if p_reg_date is null or p_reg_date < c.d_dod then raise exception 'Registration date cannot be before the date of death.'; end if;
  if p_reg_date > (now() at time zone 'Asia/Manila')::date then raise exception 'Registration date cannot be in the future.'; end if;
  if exists (select 1 from public.cases where lower(lcr_no) = lower(btrim(p_lcr_no)) and id <> p_id) then
    raise exception 'Registry number % is already used.', p_lcr_no;
  end if;

  update public.cases set status = 'REGISTERED_AND_ARCHIVED', lcr_no = btrim(p_lcr_no), reg_date = p_reg_date,
    reg_registrar = public.my_name(), reg_notes = p_notes, reg_ts = now(), reg_at = now() where id = p_id;
  perform public.log_event(p_id, 'Registered and archived', 'Registry no. ' || btrim(p_lcr_no));
  perform public.queue_sms(p_id, 'Bansud MCR: the death record ' || c.tracking_id ||
    ' is registered. You may claim the certificate at the Civil Registrar''s office.');
end $$;

-- MCR attaches a scan (the file itself is uploaded to Storage bucket "scans" first)
create or replace function public.add_scan(p_case uuid, p_kind text, p_name text, p_size bigint, p_mime text, p_path text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() not in ('mcr','admin') then raise exception 'Only the MCR can attach scans.'; end if;
  if not exists (select 1 from public.cases where id = p_case) then raise exception 'Case not found.'; end if;
  insert into public.documents (case_id, kind, file_name, size_bytes, mime, storage_path)
  values (p_case, p_kind, p_name, p_size, p_mime, p_path);
  perform public.log_event(p_case, 'Scan attached', p_name);
end $$;

-- log when the MCR edits the details of a case
create or replace function public.cases_after_edit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.log_event(new.id, 'Details edited', null);
  return new;
end $$;

create trigger cases_after_edit after update of d_name, d_sex, d_age, d_civil, d_dod, d_tod, d_place, d_barangay,
  d_cause, r_name, r_rel, r_contact on public.cases
  for each row when (old.* is distinct from new.*) execute function public.cases_after_edit();

-- ---------------------------------------------------------------------
-- 5. PERMISSIONS + ROW-LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.cases             enable row level security;
alter table public.case_events       enable row level security;
alter table public.documents         enable row level security;
alter table public.sms_log           enable row level security;
alter table public.tracking_counters enable row level security;   -- no policies = nobody but the server functions

revoke all on public.profiles, public.cases, public.case_events, public.documents,
              public.sms_log, public.tracking_counters from anon, authenticated;
revoke all on all functions in schema public from public, anon;

-- profiles: staff can read names/roles; each user edits nothing; admin manages
grant select on public.profiles to authenticated;
grant update (username, full_name, role, phone, active) on public.profiles to authenticated;
create policy profiles_read   on public.profiles for select to authenticated using (public.my_role() is not null or id = auth.uid());
create policy profiles_admin  on public.profiles for update to authenticated using (public.my_role() = 'admin') with check (public.my_role() = 'admin');

-- cases: all active staff read; MCR/admin create; MCR/admin edit the details while the folder is with the MCR.
-- Status and workflow columns are NOT updatable from the browser: only the functions above change them.
grant select, insert on public.cases to authenticated;
grant update (d_name, d_sex, d_age, d_civil, d_dod, d_tod, d_place, d_barangay, d_cause, r_name, r_rel, r_contact)
  on public.cases to authenticated;
create policy cases_read on public.cases for select to authenticated using (public.my_role() is not null);
create policy cases_insert on public.cases for insert to authenticated with check (
  public.my_role() in ('mcr','admin') and (
    (status = 'INTAKE_LOGGED' and not legacy and lcr_no is null and mho_decision is null and reg_ts is null)
    or (status = 'REGISTERED_AND_ARCHIVED' and legacy and lcr_no is not null and reg_date is not null)
  )
);
create policy cases_edit on public.cases for update to authenticated
  using (public.my_role() in ('mcr','admin') and status in ('INTAKE_LOGGED','RETURNED_TO_MCR'))
  with check (public.my_role() in ('mcr','admin') and status in ('INTAKE_LOGGED','RETURNED_TO_MCR'));

-- audit trail: read-only for staff (written by functions only)
grant select on public.case_events to authenticated;
create policy events_read on public.case_events for select to authenticated using (public.my_role() is not null);

-- scans
grant select on public.documents to authenticated;     -- rows are added by add_scan()
create policy docs_read   on public.documents for select to authenticated using (public.my_role() is not null);

-- SMS outbox: admin can read; the Edge Function uses the service role to send
grant select on public.sms_log to authenticated;
create policy sms_admin on public.sms_log for select to authenticated using (public.my_role() = 'admin');

-- the browser may call these
grant execute on function public.my_role(), public.my_name() to authenticated;
grant execute on function public.send_to_mho(uuid) to authenticated;
grant execute on function public.mho_decide(uuid, text, text, boolean) to authenticated;
grant execute on function public.mcr_register(uuid, text, date, text, boolean) to authenticated;
grant execute on function public.add_scan(uuid, text, text, bigint, text, text) to authenticated;

-- ---------------------------------------------------------------------
-- 6. PRIVATE STORAGE BUCKET FOR SCANS
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('scans', 'scans', false, 5242880, array['image/jpeg','image/png','application/pdf'])
on conflict (id) do nothing;

create policy scans_read   on storage.objects for select to authenticated
  using (bucket_id = 'scans' and public.my_role() is not null);
create policy scans_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'scans' and public.my_role() in ('mcr','admin'));

-- ---------------------------------------------------------------------
-- 7. CREATE YOUR FIRST ADMIN  (run AFTER you add a user in Authentication > Users)
--    Replace the email, remove the leading "--" on the 4 lines, and run just that part.
-- ---------------------------------------------------------------------
-- update public.profiles
--    set role = 'admin', active = true, full_name = 'Your Name'
--  where id = (select id from auth.users where email = 'you@example.com');

-- Then, for each MCR / MHO staff member you add in Authentication > Users:
-- update public.profiles set role = 'mcr', active = true, full_name = 'Juan Dela Cruz'
--  where id = (select id from auth.users where email = 'mcr@example.com');
-- update public.profiles set role = 'mho', active = true, full_name = 'Dr. Maria Santos'
--  where id = (select id from auth.users where email = 'mho@example.com');
