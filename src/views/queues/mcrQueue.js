'use strict';
/* queues */
function mcrQueue() {
  const open = db.cases.filter(c => OPEN.includes(c.status));
  const prio = c => (['RETURNED_TO_MCR', 'MHO_VERIFIED', 'INTAKE_LOGGED'].includes(c.status) ? 0 : 1);
  open.sort((a, b) => prio(a) - prio(b) || a.createdAt.localeCompare(b.createdAt));
  return `<div class="sboxes">
      ${sbox(countBy(open, 'INTAKE_LOGGED'), 'Logged, to hand over', 'teal', 'file', 'INTAKE_LOGGED')}
      ${sbox(countBy(open, 'PENDING_MHO_REVIEW'), 'At the MHO', 'yellow', 'clock', 'PENDING_MHO_REVIEW')}
      ${sbox(countBy(open, 'MHO_VERIFIED'), 'Ready to register', 'green', 'ok', 'MHO_VERIFIED')}
      ${sbox(countBy(open, 'RETURNED_TO_MCR'), 'Returned by MHO', 'red', 'undo', 'RETURNED_TO_MCR')}
    </div>
    <div class="card"><div class="card-h">${icon('queue')}<h3>${open.length} open case${open.length === 1 ? '' : 's'}</h3></div>
    ${caseTable(open, 'Select “Log new death” to start the first case.')}</div>`;
}
