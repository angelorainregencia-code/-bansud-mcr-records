'use strict';
function navBadge(k) {
  if (k !== 'queue') return 0;
  const cs = db.cases;
  if (S.user.role === 'mcr') return cs.filter(c => ['INTAKE_LOGGED', 'MHO_VERIFIED', 'RETURNED_TO_MCR'].includes(c.status)).length;
  if (S.user.role === 'mho') return cs.filter(c => c.status === 'PENDING_MHO_REVIEW').length;
  return 0;
}
