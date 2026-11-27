'use strict';
async function toggleUser(id) {
  const u = db.users.find(x => x.id === id);
  if (!can('admin') || !u || id === S.user.id) return;
  const { error } = await sb.from('profiles').update({ active: !u.active }).eq('id', id);
  if (!fail(error)) { u.active = !u.active; toast(u.active ? 'Account activated.' : 'Account deactivated.', 'ok'); }
  render();
}
