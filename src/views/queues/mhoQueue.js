'use strict';
function mhoQueue() {
  const q = db.cases.filter(c => c.status === 'PENDING_MHO_REVIEW').sort((a, b) => (a.sentAt || '').localeCompare(b.sentAt || ''));
  return `<div class="sboxes">
      ${sbox(q.length, 'Awaiting your review', 'yellow', 'clock', 'PENDING_MHO_REVIEW')}
      ${sbox(countBy(db.cases, 'MHO_VERIFIED'), 'Waiting for the MCR to register', 'green', 'ok', 'MHO_VERIFIED')}
      ${sbox(countBy(db.cases, 'RETURNED_TO_MCR'), 'Returned to the MCR', 'red', 'undo', 'RETURNED_TO_MCR')}
    </div>
    <div class="card"><div class="card-h">${icon('queue')}<h3>Folders to review</h3></div>${caseTable(q, 'No folders are waiting for medical review.')}</div>`;
}
