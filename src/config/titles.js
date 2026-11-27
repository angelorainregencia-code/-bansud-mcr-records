'use strict';
const TITLES = {
  new: ['Log a new death', 'Encode the intake details. The system gives you a tracking ID and a cover sheet for the paper folder.'],
  edit: ['Edit case details', 'Correct the details, then hand the folder over to the MHO again if it was returned.'],
  legacy: ['Add a past record', 'Encode a death already registered on paper so it can be found by search.'],
  search: ['Search records', 'Find any case by name, date, barangay, cause of death or registry number.'],
  overview: ['Overview', 'Where cases stand, how long each step takes, and where deaths were recorded.'],
  users: ['Users', 'Who can sign in, and as what.'],
  sms: ['SMS outbox', 'Messages the system would send to families.'],
  audit: ['Audit trail', 'Every action on every case.'],
  data: ['Data', 'Back up or reset what this browser holds.']
};

const QTITLES = {
  mcr: ['Work queue', 'Open cases. Those that need you are listed first.'],
  mho: ['Review queue', 'Paper folders handed over by the MCR, oldest first. Mark a case verified once you have signed the paper certificate.']
};
