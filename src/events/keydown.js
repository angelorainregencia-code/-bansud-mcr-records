'use strict';
document.addEventListener('keydown', guard('keydown listener', e => { if (e.key === 'Escape') closeModal(); }));
