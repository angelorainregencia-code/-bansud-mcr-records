'use strict';
A.handover = async function (d) {
  const c = C(d.id);
  if (!c || !can('mcr') || !['INTAKE_LOGGED', 'RETURNED_TO_MCR'].includes(c.status)) return;
  const { error } = await sb.rpc('send_to_mho', { p_id: d.id });
  if (fail(error)) return;
  await reloadCase(d.id); closeModal(); render(); toast('Marked as handed over to the MHO.', 'ok');
};
