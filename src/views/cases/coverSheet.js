'use strict';
function coverSheet(id) {
  const c = C(id); if (!c) return;
  const d = c.deceased;
  openModal(`<div class="permit">
    <div class="permit-head"><div class="small">Municipality of Bansud, Oriental Mindoro<br>Municipal Civil Registrar</div><h2>CASE COVER SHEET</h2></div>
    <div class="permit-body"><div class="permit-info"><dl class="kv">
      <dt>Tracking ID</dt><dd><b>${esc(c.trackingId)}</b></dd>
      <dt>Name of deceased</dt><dd><b>${esc(d.name)}</b></dd><dt>Age, sex</dt><dd>${esc(d.age)}, ${esc(d.sex).toLowerCase()}</dd>
      <dt>Date of death</dt><dd>${fmtDate(d.dod)}</dd><dt>Barangay</dt><dd>${esc(d.barangay)}</dd>
      <dt>Reported by</dt><dd>${esc(c.reporter.name || '—')}</dd><dt>Logged</dt><dd>${fmt(c.createdAt)}</dd></dl></div>
      <div class="permit-qr"><div id="qrbox"></div><div class="code">${esc(c.trackingId)}</div></div></div>
    <p class="permit-foot">Attach this sheet to the paper folder. Scan the QR code or type the tracking ID in Search records to see where the folder is.</p>
  </div>
  <div class="row" style="margin-top:1rem"><button class="btn" data-act="print">Print cover sheet</button></div>`);
  const box = $('#qrbox');
  if (window.QRCode) { new window.QRCode(box, { text: c.trackingId, width: 150, height: 150 }); }
  else box.innerHTML = '<div class="muted small">QR library not loaded (offline). Use the tracking ID below.</div>';
}
