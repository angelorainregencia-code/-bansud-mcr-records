'use strict';
/* One listener for every form that has a data-form attribute. The handler lives in forms/<group>/<form-name>.js */
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]'); if (!f) return;
  e.preventDefault();
  const fn = Fm[f.dataset.form];
  if (!fn) { if (window.BR_TRACE) console.warn('[form] no handler for data-form="' + f.dataset.form + '"'); return; }
  if (window.BR_TRACE) console.log('[form]', f.dataset.form, Object.assign({}, f.dataset));
  guard('form "' + f.dataset.form + '"', fn)(f);
});
