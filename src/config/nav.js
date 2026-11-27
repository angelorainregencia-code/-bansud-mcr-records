'use strict';
const NAV = {
  mcr:   [['queue', 'Work queue'], ['new', 'Log new death'], ['search', 'Search records'], ['legacy', 'Add past record'], ['overview', 'Overview']],
  mho:   [['queue', 'Review queue'], ['search', 'Search records']],
  admin: [['overview', 'Overview'], ['search', 'Search records'], ['users', 'Users'], ['sms', 'SMS outbox'], ['audit', 'Audit trail'], ['data', 'Data']]
};

const NAV_ICON = { queue: 'check', new: 'plus', search: 'search', legacy: 'archive', overview: 'chart', users: 'user', sms: 'msg', audit: 'log', data: 'db' };
