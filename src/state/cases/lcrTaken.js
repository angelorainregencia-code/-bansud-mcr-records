'use strict';
const lcrTaken = (no, exceptId) => db.cases.some(c => c.lcrNo === no && c.id !== exceptId);
