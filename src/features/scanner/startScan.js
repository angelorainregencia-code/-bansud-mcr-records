'use strict';
async function startScan() {
  if (!('BarcodeDetector' in window) || !navigator.mediaDevices) { toast('This browser can’t scan QR codes. Type the tracking ID instead.', 'bad'); return; }
  try {
    const det = new window.BarcodeDetector({ formats: ['qr_code'] });
    S.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    const v = $('#scanvideo'); v.srcObject = S.stream; v.hidden = false; await v.play();
    S.scanTimer = setInterval(async () => {
      try {
        const found = await det.detect(v);
        if (found.length) { const code = found[0].rawValue; stopScan(); $('#s-q').value = code; runSearch(); }
      } catch (e) { /* keep scanning */ }
    }, 400);
  } catch (e) { stopScan(); toast('Could not open the camera. Check permissions or type the tracking ID.', 'bad'); }
}
