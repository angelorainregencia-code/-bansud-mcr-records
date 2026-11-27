'use strict';
async function setUserRole(id, role) {
  if (!can('admin') || id === S.user.id) return;
  const { error } = await sb.from('profiles').update({ role }).eq('id', id);
  if (!fail(error)) { const u = db.users.find(x => x.id === id); if (u) u.role = role; toast('Role saved.', 'ok'); }
  render();
}
