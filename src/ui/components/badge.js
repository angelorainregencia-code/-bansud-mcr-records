'use strict';
const badge = st => { const [l, k] = STATUS[st] || [st, 'info']; return `<span class="badge ${k}">${esc(l)}</span>`; };
