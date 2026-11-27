'use strict';
/* admin: approve accounts and set roles. New accounts are created in Supabase (Authentication > Users). */
function adminUsers() {
  const roles = { ...ROLES, pending: 'Waiting for approval' };
  const rows = db.users.map(u => {
    const me = u.id === S.user.id;
    const sel = me ? roles[u.role] : `<select data-user-role="${esc(u.id)}" aria-label="Role of ${esc(u.name)}">${Object.entries(roles).map(([k, l]) => `<option value="${k}"${k === u.role ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
    return `<tr><td>${esc(u.username)}</td><td>${esc(u.name)}</td><td>${sel}</td><td>${u.active ? '<span class="badge ok">Active</span>' : '<span class="badge warn">Not active</span>'}</td><td class="right">${me ? '' : `<button class="btn sec sm" data-act="toggle-user" data-id="${esc(u.id)}">${u.active ? 'Deactivate' : 'Activate'}</button>`}</td></tr>`;
  }).join('');
  return `<div class="card"><div class="tablewrap"><table><thead><tr><th>Email name</th><th>Display name</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>
  <div class="card"><h3>Add a person</h3><ol class="small"><li>In Supabase open Authentication → Users → Add user, and enter their email and a password.</li><li>Come back here and press Refresh. They appear as “Waiting for approval”.</li><li>Choose their role, then press Activate.</li></ol></div>`;
}
