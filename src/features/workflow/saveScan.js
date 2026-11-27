'use strict';
async function saveScan(id) {
  const c = C(id), file = $('#newscan').files && $('#newscan').files[0];
  if (!c || !can('mcr') || c.status !== 'REGISTERED_AND_ARCHIVED') return;
  if (!file) { toast('Choose a file first.', 'bad'); return; }
  const err = await uploadScan(c.id, file, 'Signed death certificate (scan)');
  if (err) { toast(err, 'bad'); return; }
  await reloadCase(c.id); caseDetail(c.id); toast('Scan saved.', 'ok');
}
