'use strict';
const fmtDate = d => d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('en-PH', { dateStyle: 'medium' }) : '—';
