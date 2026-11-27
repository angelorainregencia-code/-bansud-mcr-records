'use strict';
function stageState(c) {
  const st = c.status;
  const done = [true,
    ['PENDING_MHO_REVIEW', 'MHO_VERIFIED', 'REGISTERED_AND_ARCHIVED'].includes(st),
    ['MHO_VERIFIED', 'REGISTERED_AND_ARCHIVED'].includes(st),
    st === 'REGISTERED_AND_ARCHIVED'];
  return { done, cur: done.indexOf(false), stop: st === 'RETURNED_TO_MCR' ? 1 : -1 };
}
