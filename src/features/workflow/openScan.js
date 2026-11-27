'use strict';
/* Opens a scan through a short-lived signed link (the bucket is private). */
async function openScan(path) {
  const win = window.open('', '_blank');             // opened first so the popup blocker allows it
  const { data, error } = await sb.storage.from('scans').createSignedUrl(path, 60);
  if (fail(error) || !data) { if (win) win.close(); return; }
  if (win) win.location = data.signedUrl; else window.location = data.signedUrl;
}
