'use strict';
/* Database row (cases + case_events + documents) -> the case object the views use. */
function caseFromRow(r) {
  const byKind = {};
  (r.documents || []).slice().sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
    .forEach(x => { byKind[x.kind] = x; });                       // newest scan of each kind wins
  const docs = Object.values(byKind).map(x => ({ kind: x.kind, name: x.file_name, size: x.size_bytes || 0, type: x.mime, path: x.storage_path }));
  const history = (r.case_events || []).slice()
    .sort((a, b) => String(a.ts).localeCompare(String(b.ts)) || a.id - b.id)
    .map(e => ({ ts: e.ts, by: e.by_name || 'System', action: e.action, note: e.note || '' }));
  return {
    id: r.id, trackingId: r.tracking_id, status: r.status, createdAt: r.created_at, createdBy: r.created_by,
    legacy: !!r.legacy, sample: !!r.sample,
    deceased: { name: r.d_name, sex: r.d_sex || '', age: r.d_age || '', civil: r.d_civil || '', dod: r.d_dod, tod: r.d_tod ? String(r.d_tod).slice(0, 5) : '',
      place: r.d_place || '', barangay: r.d_barangay || '', cause: r.d_cause || '' },
    reporter: { name: r.r_name || '', rel: r.r_rel || '', contact: r.r_contact || '' },
    docs,
    mho: r.mho_decision ? { officer: r.mho_officer || '', decision: String(r.mho_decision).toUpperCase(), notes: r.mho_notes || '', ts: r.mho_ts } : null,
    lcrNo: r.lcr_no || null,
    reg: r.lcr_no ? { registrar: r.reg_registrar || '', ts: r.reg_ts, regDate: r.reg_date, notes: r.reg_notes || '' } : null,
    sentAt: r.sent_at, verifiedAt: r.verified_at, regAt: r.reg_at,
    history
  };
}
