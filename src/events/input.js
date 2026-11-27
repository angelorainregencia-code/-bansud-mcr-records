'use strict';
document.addEventListener('input', guard('input listener', e => {
  if (e.target.closest('form[data-form="search"]')) { runSearch(); return; }
  if (!e.target.matches('[data-filter]')) return;
  const q = e.target.value.trim().toLowerCase();
  e.target.closest('.card, main').querySelectorAll('tbody tr[data-hay]').forEach(tr => { tr.style.display = tr.dataset.hay.includes(q) ? '' : 'none'; });
}));
