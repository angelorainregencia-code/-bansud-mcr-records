'use strict';
/* intake / past-record form */
function caseFormView(mode, c) {
  const d = c ? c.deceased : {}, f = c ? c.reporter : {};
  const v = (o, k) => esc(o[k] ?? '');
  const sel = (o, k, val) => (o[k] === val ? 'selected' : '');
  const legacy = mode === 'legacy', edit = mode === 'edit';
  const brgy = BARANGAYS.map(b => `<option ${d.barangay === b ? 'selected' : ''}>${esc(b)}</option>`).join('');
  return `<div class="card">
  <form data-form="case" data-mode="${mode}" data-edit="${edit ? c.id : ''}">
    <h4 style="margin-top:0">About the deceased</h4>
    <div class="grid3">
      <div class="field"><label for="f-name">Full name (Last, First Middle)</label><input id="f-name" name="name" value="${v(d, 'name')}" required></div>
      <div class="field"><label for="f-age">Age</label><input id="f-age" name="age" type="number" min="0" max="130" value="${v(d, 'age')}" required></div>
      <div class="field"><label for="f-sex">Sex</label><select id="f-sex" name="sex" required><option value="">Select</option><option ${sel(d, 'sex', 'Male')}>Male</option><option ${sel(d, 'sex', 'Female')}>Female</option></select></div>
      <div class="field"><label for="f-civil">Civil status</label><select id="f-civil" name="civil"><option ${sel(d, 'civil', 'Single')}>Single</option><option ${sel(d, 'civil', 'Married')}>Married</option><option ${sel(d, 'civil', 'Widowed')}>Widowed</option><option ${sel(d, 'civil', 'Separated')}>Separated</option></select></div>
      <div class="field"><label for="f-dod">Date of death</label><input id="f-dod" name="dod" type="date" max="${today()}" value="${v(d, 'dod')}" required></div>
      <div class="field"><label for="f-tod">Time of death</label><input id="f-tod" name="tod" type="time" value="${v(d, 'tod')}"></div>
      <div class="field"><label for="f-brgy">Barangay</label><select id="f-brgy" name="brgy" required><option value="">Select</option>${brgy}</select></div>
      <div class="field"><label for="f-place">Place of death</label><input id="f-place" name="place" value="${v(d, 'place')}" required></div>
    </div>
    <div class="field"><label for="f-cause">Cause of death (as written on the paper certificate)</label><input id="f-cause" name="cause" value="${v(d, 'cause')}" required></div>
    <h4>${legacy ? 'Reporting party (optional for past records)' : 'Reporting party'}</h4>
    <div class="grid3">
      <div class="field"><label for="f-rep">Name</label><input id="f-rep" name="rep" value="${v(f, 'name')}" ${legacy ? '' : 'required'}></div>
      <div class="field"><label for="f-rel">Relationship</label><input id="f-rel" name="rel" value="${v(f, 'rel')}" ${legacy ? '' : 'required'}></div>
      <div class="field"><label for="f-contact">Mobile number (for SMS updates)</label><input id="f-contact" name="contact" inputmode="tel" placeholder="09XXXXXXXXX" value="${v(f, 'contact')}" ${legacy ? '' : 'required'}></div>
    </div>
    ${legacy ? `<h4>Registry details</h4>
    <div class="grid3">
      <div class="field"><label for="f-lcr">Registry number</label><input id="f-lcr" name="lcr" placeholder="e.g. ${year() - 1}-0123" required></div>
      <div class="field"><label for="f-regdate">Date registered</label><input id="f-regdate" name="regdate" type="date" max="${today()}" required></div>
    </div>
    <div class="field"><label for="f-scan">Scan of the signed certificate (PDF or image, up to 600 KB)</label><input id="f-scan" name="scan" type="file" accept="image/*,application/pdf"></div>` : ''}
    <div class="row"><button class="btn">${legacy ? 'Save to archive' : edit ? 'Save changes' : 'Log death and create cover sheet'}</button>${edit ? '<button type="button" class="btn sec" data-act="nav" data-view="queue">Cancel</button>' : ''}</div>
  </form></div>`;
}
