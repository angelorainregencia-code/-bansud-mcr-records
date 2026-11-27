'use strict';
async function mcrRegister(id) {
  const c = C(id);
  if (!c || !can('mcr') || c.status !== 'MHO_VERIFIED') return;
  const lcr = $('#lcrno').value.trim(), regdate = $('#regdate').value;
  if (!($('#signed') || {}).checked) { toast('Confirm that you signed the paper certificate and recorded it in the registry book.', 'bad'); return; }
  if (!lcr) { toast('Enter the registry number.', 'bad'); return; }
  if (lcrTaken(lcr, c.id)) { toast(`Registry number ${lcr} is already used by another record.`, 'bad'); return; }
  if (!regdate || regdate > today() || regdate < c.deceased.dod) { toast('The registration date must be on or after the date of death, and not in the future.', 'bad'); return; }
  const file = $('#regscan').files && $('#regscan').files[0];
  const bad = file && checkScan(file); if (bad) { toast(bad, 'bad'); return; }
  const { error } = await sb.rpc('mcr_register', { p_id: id, p_lcr_no: lcr, p_reg_date: regdate, p_notes: (($('#dnotes') || {}).value || '').trim() || null, p_signed: true });
  if (fail(error)) return;
  const scanErr = file ? await uploadScan(id, file, 'Signed death certificate (scan)') : null;
  await reloadCase(id); closeModal(); render();
  if (scanErr) toast(`Registered as ${lcr}, but the scan was not saved: ${scanErr} Attach it from the record.`, 'bad');
  else toast(`Registered as ${lcr} and added to the archive.`, 'ok');
}
