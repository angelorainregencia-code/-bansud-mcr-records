'use strict';
document.addEventListener('change', guard('change listener', e => {
  const t = e.target;
  if (t.closest('form[data-form="search"]')) runSearch();
  if (t.matches('select[data-user-role]')) return setUserRole(t.dataset.userRole, t.value);
}));
