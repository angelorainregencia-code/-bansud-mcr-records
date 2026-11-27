'use strict';
function viewBody() {
  const r = S.user.role, v = S.view;
  if (v === 'search') return searchView();
  if (r === 'mcr') {
    if (v === 'new') return caseFormView('new');
    if (v === 'legacy') return caseFormView('legacy');
    if (v === 'edit') return S.editId && C(S.editId) ? caseFormView('edit', C(S.editId)) : mcrQueue();
    if (v === 'overview') return overview();
    return mcrQueue();
  }
  if (r === 'mho') return mhoQueue();
  if (r === 'admin') return ({ users: adminUsers, sms: adminSms, audit: adminAudit, data: adminData }[v] || overview)();
  return '';
}
