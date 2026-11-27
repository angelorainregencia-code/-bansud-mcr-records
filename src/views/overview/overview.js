'use strict';
/* overview */
function overview() {
  const cs = db.cases;
  const live = cs.filter(c => !c.legacy);
  const t1 = live.filter(c => c.sentAt && c.verifiedAt && c.status !== 'RETURNED_TO_MCR').map(c => new Date(c.verifiedAt) - new Date(c.sentAt));
  const t2 = live.filter(c => c.verifiedAt && c.regAt).map(c => new Date(c.regAt) - new Date(c.verifiedAt));
  const t3 = live.filter(c => c.regAt).map(c => new Date(c.regAt) - new Date(c.createdAt));
  const by = BARANGAYS.map(b => [b, cs.filter(c => c.deceased.barangay === b).length]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const max = by.length ? by[0][1] : 1;
  const bars = by.map(([b, n]) => `<div class="barrow"><span>${esc(b)}</span><div class="bartrack"><div class="barfill" style="width:${Math.round(n / max * 100)}%"></div></div><b>${n}</b></div>`).join('');
  const trow = (label, list) => `<div class="trow"><span>${esc(label)}</span><b>${list.length ? fmtDur(avg(list)) : '—'}</b><small>${list.length ? list.length + ' case' + (list.length === 1 ? '' : 's') : 'No data yet'}</small></div>`;
  return `<div class="sboxes">
      ${sbox(cs.length, 'Records in system', 'blue', 'folder', '')}
      ${sbox(countBy(cs, 'REGISTERED_AND_ARCHIVED'), 'Registered and archived', 'green', 'archive', 'REGISTERED_AND_ARCHIVED')}
      ${sbox(countBy(cs, 'PENDING_MHO_REVIEW'), 'At the MHO', 'yellow', 'clock', 'PENDING_MHO_REVIEW')}
      ${sbox(countBy(cs, 'MHO_VERIFIED'), 'Ready to register', 'teal', 'ok', 'MHO_VERIFIED')}
      ${sbox(countBy(cs, 'RETURNED_TO_MCR'), 'Returned by MHO', 'red', 'undo', 'RETURNED_TO_MCR')}
    </div>
    <div class="ovgrid">
      <div class="card"><div class="card-h">${icon('overview')}<h3>Deaths by barangay</h3></div>${bars || '<div class="empty"><b>No records yet</b>Counts appear once cases are logged.</div>'}</div>
      <div class="card hot"><div class="card-h">${icon('audit')}<h3>Average turnaround</h3></div>
        ${trow('Handed to MHO → verified', t1)}${trow('Verified → registered', t2)}${trow('Logged → registered', t3)}
        <p class="small" style="margin:.8rem 0 0;opacity:.8">Measured on cases logged in this system. Past records added later are left out.</p></div>
    </div>`;
}
