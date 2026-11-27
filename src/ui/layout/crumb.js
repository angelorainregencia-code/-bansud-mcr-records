'use strict';
const crumb = () => { if (S.view === 'edit') return 'Edit case'; const n = NAV[S.user.role].find(x => x[0] === S.view); return n ? n[1] : ''; };
