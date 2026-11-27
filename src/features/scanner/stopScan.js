'use strict';
function stopScan() {
  if (S.scanTimer) { clearInterval(S.scanTimer); S.scanTimer = null; }
  if (S.stream) { S.stream.getTracks().forEach(t => t.stop()); S.stream = null; }
  const v = $('#scanvideo'); if (v) v.hidden = true;
}
