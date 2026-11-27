'use strict';
/* One listener for every button that has a data-act attribute. The handler lives in actions/<group>/<action-name>.js */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || el.type === 'file') return;
  const fn = A[el.dataset.act];
  if (!fn) { if (window.BR_TRACE) console.warn('[action] no handler for data-act="' + el.dataset.act + '"'); return; }
  if (el.tagName === 'A') e.preventDefault();
  if (window.BR_TRACE) console.log('[action]', el.dataset.act, Object.assign({}, el.dataset));
  guard('action "' + el.dataset.act + '"', fn)(el.dataset, el, e);
});
