'use strict';
async function mhoDecide(id, decision) {
  const c = C(id), notes = (($('#dnotes') || {}).value || '').trim(), signed = !!($('#signed') || {}).checked;
  if (!c || !can('mho') || c.status !== 'PENDING_MHO_REVIEW') return;
  if (decision === 'VERIFIED' && !signed) { toast('Confirm that you signed the paper certificate first.', 'bad'); return; }
  if (decision === 'RETURNED' && !notes) { toast('Add a note explaining what the MCR needs to fix.', 'bad'); return; }
  const { error } = await sb.rpc('mho_decide', { p_id: id, p_decision: decision === 'VERIFIED' ? 'verify' : 'return', p_notes: notes || null, p_signed: signed });
  if (fail(error)) return;
  await reloadCase(id); closeModal(); render();
  toast(decision === 'VERIFIED' ? 'Marked as MHO verified. The MCR can now register it.' : 'Returned to the MCR.', 'ok');
}
