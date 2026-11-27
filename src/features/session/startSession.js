'use strict';
/* After a successful sign-in: load the profile (role) and all data. Returns true if the user may enter. */
async function startSession(authUser) {
  const { data: p, error } = await sb.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
  if (fail(error)) return false;
  if (!p || !p.active || p.role === 'pending') {
    await sb.auth.signOut();
    toast('Your account is waiting for the administrator to approve it.', 'bad');
    return false;
  }
  S.user = profileFromRow(p); S.view = null;
  if (!(await loadAll())) { S.user = null; await sb.auth.signOut(); return false; }
  return true;
}
