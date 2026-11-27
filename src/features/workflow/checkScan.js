'use strict';
/* Returns a message if the file can't be uploaded, otherwise null. */
function checkScan(file) {
  if (file.size > MAX_FILE) return 'The scan is larger than 5 MB. Compress it and try again.';
  if (!SCAN_TYPES.includes(file.type)) return 'The scan must be a JPG, PNG or PDF file.';
  return null;
}
