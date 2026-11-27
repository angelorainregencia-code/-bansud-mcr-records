'use strict';
/* shared case table */
function caseTable(list, emptyMsg, opts = {}) {
  if (!list.length) return `<div class="empty"><b>Nothing here yet</b>${esc(emptyMsg || 'No records.')}</div>`;
  const rows = list.map(c => {
    const last = c.history.length ? c.history[c.history.length - 1].ts : c.createdAt;
    const hay = `${c.trackingId} ${c.deceased.name} ${c.lcrNo || ''} ${c.deceased.barangay}`.toLowerCase();
    return `<tr data-hay="${esc(hay)}">
      <td><b>${esc(c.trackingId)}</b>${c.lcrNo ? `<br><span class="muted small">Registry no. ${esc(c.lcrNo)}</span>` : ''}</td>
      <td>${esc(c.deceased.name)}${c.sample ? ' <span class="badge done">Sample</span>' : ''}<br><span class="muted small">${esc(c.deceased.age)} years old, ${esc(c.deceased.sex).toLowerCase()} · ${esc(c.deceased.barangay)}</span></td>
      <td>${fmtDate(c.deceased.dod)}</td>
      <td>${stepper(c, true)}</td>
      <td>${badge(c.status)}<br><span class="muted small">${fmt(last)}</span></td>
      <td class="right"><button class="btn sm" data-act="case" data-id="${c.id}">Open</button></td></tr>`;
  }).join('');
  const filter = opts.filter === false ? '' : `<div class="field"><input data-filter placeholder="Filter this list by name, tracking ID, registry number or barangay" aria-label="Filter list"></div>`;
  return `${filter}<div class="tablewrap"><table><thead><tr><th>Tracking</th><th>Deceased</th><th>Date of death</th><th>Progress</th><th>Status</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
