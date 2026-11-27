'use strict';
/* Shows an error in the red banner at the bottom of the page and in the console.
 * `where` says which handler failed, e.g. 'action "handover"'. The file and line come from
 * the error's stack, so they are shown even when the page is opened straight from disk
 * (where the browser hides details from the global error event). */
function reportError(where, err) {
  const frame = String((err && err.stack) || '').split('\n').find(l => l.includes('/src/')) || '';
  const at = frame.replace(/^.*\/src\//, 'src/').replace(/\)\s*$/, '');
  console.error('[error] ' + where, err);
  if (window.BR_BANNER) window.BR_BANNER('Error in ' + where + ': ' + (err && err.message ? err.message : err), at ? 'at ' + at : '');
}
