'use strict';
/* Re-reads the data so changes made on another computer show up. quiet = no toast, and skip while a window is open. */
async function refreshData(quiet) {
  if (!S.user) return;
  if (quiet && ($('#modal-root').innerHTML || !['queue', 'overview'].includes(S.view))) return;
  if (await loadAll()) { render(); if (!quiet) toast('Up to date.', 'ok'); }
}
