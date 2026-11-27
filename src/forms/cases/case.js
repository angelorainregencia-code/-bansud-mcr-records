'use strict';
Fm.case = async function (form) {
  if (!can('mcr')) return;
  const el = form.elements, mode = form.dataset.mode;
  const legacy = mode === 'legacy', edit = mode === 'edit';
  const contact = el.contact.value.trim();
  if ((!legacy || contact) && !PHONE.test(contact)) { toast('Enter a valid Philippine mobile number, like 09171234567.', 'bad'); return; }
  if (el.dod.value > today()) { toast('The date of death can’t be in the future.', 'bad'); return; }
  const deceased = { name: el.name.value.trim(), age: el.age.value, sex: el.sex.value, civil: el.civil.value, dod: el.dod.value, tod: el.tod.value, place: el.place.value.trim(), barangay: el.brgy.value, cause: el.cause.value.trim() };
  const reporter = { name: el.rep.value.trim(), rel: el.rel.value.trim(), contact };
  const row = caseToRow(deceased, reporter);

  if (edit) {
    const c = C(form.dataset.edit);
    if (!c || !['INTAKE_LOGGED', 'RETURNED_TO_MCR'].includes(c.status)) return;
    const { data, error } = await sb.from('cases').update(row).eq('id', c.id).select('id');
    if (fail(error)) return;
    if (!data || !data.length) { toast('This record can no longer be edited.', 'bad'); return; }
    await reloadCase(c.id);
    S.view = 'queue'; S.editId = null; render(); toast('Changes saved.', 'ok');
    return;
  }

  if (legacy) {
    const lcr = el.lcr.value.trim(), regdate = el.regdate.value;
    if (lcrTaken(lcr)) { toast(`Registry number ${lcr} is already used by another record.`, 'bad'); return; }
    if (regdate < deceased.dod || regdate > today()) { toast('The registration date must be on or after the date of death, and not in the future.', 'bad'); return; }
    const file = el.scan.files && el.scan.files[0];
    const bad = file && checkScan(file); if (bad) { toast(bad, 'bad'); return; }
    const now = nowISO();
    const { data, error } = await sb.from('cases').insert({ ...row, status: 'REGISTERED_AND_ARCHIVED', legacy: true, lcr_no: lcr, reg_date: regdate, reg_registrar: S.user.name, reg_ts: now, reg_at: now }).select('id').single();
    if (fail(error)) return;
    const scanErr = file ? await uploadScan(data.id, file, 'Signed death certificate (scan)') : null;
    await reloadCase(data.id);
    S.view = 'search'; render();
    if (scanErr) toast(`Saved as ${lcr}, but the scan was not saved: ${scanErr}`, 'bad'); else toast(`Saved to the archive as ${lcr}.`, 'ok');
    return;
  }

  const { data, error } = await sb.from('cases').insert({ ...row, status: 'INTAKE_LOGGED' }).select('id').single();
  if (fail(error)) return;
  const c = await reloadCase(data.id);
  if (!c) return;
  S.view = 'queue'; render(); coverSheet(c.id); toast(`Logged as ${c.trackingId}. Print the cover sheet for the folder.`, 'ok');
};
