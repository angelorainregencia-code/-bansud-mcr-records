-- =====================================================================
-- Patch 01: run this ONCE if you already ran the first schema.sql.
-- (A fresh install using the current schema.sql already includes it.)
-- Adds: add_scan() for uploads, "Details edited" audit log, and
-- clears the old MHO note when a returned folder is handed over again.
-- =====================================================================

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

create or replace function public.add_scan(p_case uuid, p_kind text, p_name text, p_size bigint, p_mime text, p_path text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() not in ('mcr','admin') then raise exception 'Only the MCR can attach scans.'; end if;
  if not exists (select 1 from public.cases where id = p_case) then raise exception 'Case not found.'; end if;
  insert into public.documents (case_id, kind, file_name, size_bytes, mime, storage_path)
  values (p_case, p_kind, p_name, p_size, p_mime, p_path);
  perform public.log_event(p_case, 'Scan attached', p_name);
end $$;

create or replace function public.cases_after_edit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.log_event(new.id, 'Details edited', null);
  return new;
end $$;

drop trigger if exists cases_after_edit on public.cases;
create trigger cases_after_edit after update of d_name, d_sex, d_age, d_civil, d_dod, d_tod, d_place, d_barangay,
  d_cause, r_name, r_rel, r_contact on public.cases
  for each row when (old.* is distinct from new.*) execute function public.cases_after_edit();

revoke insert on public.documents from authenticated;
drop policy if exists docs_insert on public.documents;
revoke all on function public.add_scan(uuid, text, text, bigint, text, text) from public, anon;
grant execute on function public.add_scan(uuid, text, text, bigint, text, text) to authenticated;
