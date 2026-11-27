'use strict';
/* Re-reads one case (with its timeline and scans) after a change and swaps it into db. */
async function reloadCase(id) {
  const { data, error } = await sb.from('cases').select('*, case_events(*), documents(*)').eq('id', id).single();
  if (fail(error)) return null;
  const c = caseFromRow(data), i = db.cases.findIndex(x => x.id === id);
  if (i >= 0) db.cases[i] = c; else db.cases.push(c);
  return c;
}
