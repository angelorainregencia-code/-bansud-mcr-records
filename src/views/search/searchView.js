'use strict';
/* search */
function searchView() {
  const brgy = BARANGAYS.map(b => `<option>${esc(b)}</option>`).join('');
  const stat = Object.entries(STATUS).map(([k, [l]]) => `<option value="${k}">${esc(l)}</option>`).join('');
  return `<div class="card"><div class="card-h">${icon('search')}<h3>Find a record</h3></div><form data-form="search" autocomplete="off">
      <div class="grid3">
        <div class="field"><label for="s-q">Name or tracking ID</label><div class="row" style="flex-wrap:nowrap"><input id="s-q" name="q" placeholder="e.g. Reyes or BSD-DR-2026-00001"><button type="button" class="btn sec sm" data-act="scan">Scan</button></div></div>
        <div class="field"><label for="s-lcr">Registry number</label><input id="s-lcr" name="lcr" placeholder="e.g. 2025-0012"></div>
        <div class="field"><label for="s-brgy">Barangay</label><select id="s-brgy" name="brgy"><option value="">All barangays</option>${brgy}</select></div>
        <div class="field"><label for="s-from">Died from</label><input id="s-from" name="from" type="date"></div>
        <div class="field"><label for="s-to">Died until</label><input id="s-to" name="to" type="date"></div>
        <div class="field"><label for="s-cause">Cause of death contains</label><input id="s-cause" name="cause" placeholder="e.g. pneumonia"></div>
        <div class="field"><label for="s-status">Status</label><select id="s-status" name="status"><option value="">Any status</option>${stat}</select></div>
      </div>
      <div class="row"><button type="button" class="btn sec sm" data-act="clear-search">Clear</button></div>
      <video id="scanvideo" playsinline muted hidden></video>
    </form></div>
    <div class="card"><div class="row spread" style="margin-bottom:.8rem"><h3 id="result-count" style="margin:0"></h3>${can('mcr', 'admin') ? '<button class="btn sec sm" data-act="export-csv">Download results (CSV)</button>' : ''}</div><div id="results"></div></div>`;
}
