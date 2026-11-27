'use strict';
const STATUS = {
  INTAKE_LOGGED:            ['Logged · not yet sent to MHO', 'info'],
  PENDING_MHO_REVIEW:       ['Pending MHO review', 'warn'],
  MHO_VERIFIED:             ['MHO verified · ready to register', 'info'],
  RETURNED_TO_MCR:          ['Returned by MHO', 'bad'],
  REGISTERED_AND_ARCHIVED:  ['Registered and archived', 'ok']
};

const OPEN = ['INTAKE_LOGGED', 'PENDING_MHO_REVIEW', 'MHO_VERIFIED', 'RETURNED_TO_MCR'];

/* stage track: Logged → At MHO → MHO verified → Archived */
const STAGES = ['Logged', 'At MHO', 'MHO verified', 'Archived'];
