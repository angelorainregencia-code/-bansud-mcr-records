'use strict';
/* case detail modal */
function caseDetail(id) {
  const c = C(id); if (!c) return;
  const d = c.deceased, f = c.reporter, r = S.user.role;
  const docs = c.docs.map(x => `<a href="#" data-act="open-scan" data-path="${esc(x.path)}">${esc(x.kind)}</a> <span class="muted small">(${esc(x.name)}, ${Math.round(x.size / 1024)} KB)</span>`).join('<br>') || 'None attached';
  const tl = [...c.history].reverse().map(h => `<li><b>${esc(h.action)}</b> <span class="muted small">· ${fmt(h.ts)} · ${esc(h.by)}</span>${h.note ? `<br><span class="small">${esc(h.note)}</span>` : ''}</li>`).join('');
  let actions = '';
  const row = [];

  if (r === 'mho' && c.status === 'PENDING_MHO_REVIEW') {
    actions = `<hr class="sep"><div class="decision"><h4 style="margin-top:0">Your review</h4>
      <div class="checks"><label><input type="checkbox" id="signed"> I have reviewed the paper certificate and signed it</label></div>
      <div class="field"><label for="dnotes">Notes (required when returning)</label><textarea id="dnotes" placeholder="e.g. cause of death incomplete, please ask the reporting party to complete it"></textarea></div>
      <div class="row"><button class="btn" data-act="mho-verify" data-id="${c.id}">Mark as MHO verified</button><button class="btn bad" data-act="mho-return" data-id="${c.id}">Return to MCR</button></div></div>`;
  }
  if (r === 'mcr' && c.status === 'MHO_VERIFIED') {
    actions = `<hr class="sep"><div class="decision"><h4 style="margin-top:0">Register and archive</h4>
      <div class="grid3">
        <div class="field"><label for="lcrno">Registry number</label><input id="lcrno" value="${esc(suggestLcr())}"></div>
        <div class="field"><label for="regdate">Date registered</label><input id="regdate" type="date" max="${today()}" value="${today()}"></div>
        <div class="field"><label for="regscan">Scan of signed certificate (optional)</label><input id="regscan" type="file" accept="image/*,application/pdf"></div>
      </div>
      <div class="checks"><label><input type="checkbox" id="signed"> I signed the paper certificate and recorded it in the registry book</label></div>
      <div class="field"><label for="dnotes">Notes (optional)</label><textarea id="dnotes"></textarea></div>
      <button class="btn" data-act="mcr-register" data-id="${c.id}">Register and archive</button></div>`;
  }
  if (r === 'mcr' && ['INTAKE_LOGGED', 'RETURNED_TO_MCR'].includes(c.status)) {
    row.push(`<button class="btn" data-act="handover" data-id="${c.id}">${c.status === 'RETURNED_TO_MCR' ? 'Hand over to MHO again' : 'Hand over to MHO'}</button>`);
    row.push(`<button class="btn sec" data-act="edit-case" data-id="${c.id}">Edit details</button>`);
  }
  if (r === 'mcr' && c.status === 'REGISTERED_AND_ARCHIVED') {
    actions = `<hr class="sep"><div class="row"><div class="field" style="margin:0;flex:1;min-width:240px"><label for="newscan">${c.docs.length ? 'Replace the scan' : 'Attach a scan of the signed certificate'}</label><input id="newscan" type="file" accept="image/*,application/pdf"></div><button class="btn sec" data-act="save-scan" data-id="${c.id}">Save scan</button></div>`;
  }
  if (!c.legacy) row.push(`<button class="btn sec" data-act="cover" data-id="${c.id}">Cover sheet</button>`);
  if (row.length) actions += `<hr class="sep"><div class="row">${row.join('')}</div>`;

  openModal(`<h3>${esc(d.name)} ${badge(c.status)}</h3><p class="muted small">${esc(c.trackingId)}${c.lcrNo ? ', registry no. ' + esc(c.lcrNo) : ''}</p>
    <div class="trackbox">${stepper(c)}</div>
    <div class="grid2"><div><h4>Deceased</h4><dl class="kv">
      <dt>Age, sex</dt><dd>${esc(d.age)}, ${esc(d.sex).toLowerCase()}, ${esc(d.civil).toLowerCase()}</dd>
      <dt>Died</dt><dd>${fmtDate(d.dod)} ${esc(d.tod || '')}</dd><dt>Place</dt><dd>${esc(d.place)}</dd>
      <dt>Barangay</dt><dd>${esc(d.barangay)}</dd><dt>Cause (as written)</dt><dd>${esc(d.cause)}</dd></dl></div>
    <div><h4>Record</h4><dl class="kv">
      <dt>Reported by</dt><dd>${f.name ? esc(f.name) + (f.rel ? ' (' + esc(f.rel) + ')' : '') : '—'}</dd><dt>Mobile</dt><dd>${esc(f.contact || '—')}</dd>
      <dt>Logged</dt><dd>${fmt(c.createdAt)}</dd><dt>Registered</dt><dd>${c.reg ? fmtDate(c.reg.regDate) : '—'}</dd>
      <dt>Scans</dt><dd>${docs}</dd></dl></div></div>
    ${c.mho ? `<p class="small"><b>MHO:</b> ${c.mho.decision === 'VERIFIED' ? 'verified' : 'returned'} by ${esc(c.mho.officer)} · ${fmt(c.mho.ts)}${c.mho.notes ? '. ' + esc(c.mho.notes) : ''}</p>` : ''}
    ${actions}
    <hr class="sep"><h4>Timeline</h4><ul class="timeline">${tl}</ul>`);
}
