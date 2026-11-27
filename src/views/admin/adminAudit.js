'use strict';
function adminAudit() {
  const ev = [];
  db.cases.forEach(c => c.history.forEach(h => ev.push({ ...h, tid: c.trackingId })));
  ev.sort((a, b) => b.ts.localeCompare(a.ts));
  const rows = ev.slice(0, 300).map(e => `<tr><td class="small">${fmt(e.ts)}</td><td>${esc(e.tid)}</td><td>${esc(e.action)}</td><td>${esc(e.by)}</td><td class="small">${esc(e.note)}</td></tr>`).join('');
  return `<div class="card">${rows ? `<div class="tablewrap"><table><thead><tr><th>Time</th><th>Case</th><th>Action</th><th>By</th><th>Note</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="empty"><b>No activity yet</b>Actions on cases will be recorded here.</div>'}</div>`;
}
