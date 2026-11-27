'use strict';
function runSearch() {
  const f = $('form[data-form="search"]'); if (!f) return;
  const g = n => (f.elements[n].value || '').trim().toLowerCase();
  const q = g('q'), lcr = g('lcr'), cause = g('cause'), brgy = f.elements.brgy.value, from = f.elements.from.value, to = f.elements.to.value, st = f.elements.status.value;
  const list = db.cases.filter(c => {
    const d = c.deceased;
    if (q && !(d.name.toLowerCase().includes(q) || c.trackingId.toLowerCase().includes(q))) return false;
    if (lcr && !(c.lcrNo || '').toLowerCase().includes(lcr)) return false;
    if (cause && !d.cause.toLowerCase().includes(cause)) return false;
    if (brgy && d.barangay !== brgy) return false;
    if (from && d.dod < from) return false;
    if (to && d.dod > to) return false;
    if (st && c.status !== st) return false;
    return true;
  }).sort((a, b) => b.deceased.dod.localeCompare(a.deceased.dod));
  S.results = list.map(c => c.id);
  $('#result-count').textContent = `${list.length} record${list.length === 1 ? '' : 's'} found`;
  $('#results').innerHTML = caseTable(list, 'No record matches these filters. Try fewer filters or a shorter name.', { filter: false });
}
