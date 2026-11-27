'use strict';
/* Uploads a scan to the private "scans" bucket, then records it on the case. Returns an error message or null. */
async function uploadScan(caseId, file, kind) {
  const bad = checkScan(file); if (bad) return bad;
  const path = `${caseId}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, '_')}`;
  const up = await sb.storage.from('scans').upload(path, file, { contentType: file.type });
  if (up.error) return up.error.message;
  const { error } = await sb.rpc('add_scan', { p_case: caseId, p_kind: kind, p_name: file.name, p_size: file.size, p_mime: file.type, p_path: path });
  return error ? error.message : null;
}
