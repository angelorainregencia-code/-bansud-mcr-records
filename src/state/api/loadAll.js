'use strict';
/* Reads everything the signed-in user may see into db. Returns false if it failed (a message is shown). */
async function loadAll() {
  const PAGE = 500, rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await sb.from('cases').select('*, case_events(*), documents(*)')
      .order('created_at', { ascending: true }).range(from, from + PAGE - 1);
    if (fail(error)) return false;
    rows.push(...data);
    if (data.length < PAGE) break;
  }
  db.cases = rows.map(caseFromRow);
  db.users = []; db.sms = [];
  if (S.user && S.user.role === 'admin') {
    const p = await sb.from('profiles').select('*').order('created_at', { ascending: true });
    if (fail(p.error)) return false;
    db.users = p.data.map(profileFromRow);
    const m = await sb.from('sms_log').select('*').order('created_at', { ascending: false }).limit(500);
    if (fail(m.error)) return false;
    db.sms = m.data.map(x => ({ ts: x.created_at, to: x.to_number, text: x.body, status: String(x.status).toUpperCase() })).reverse();
  }
  return true;
}
