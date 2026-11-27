'use strict';
A.export = function () { download(`bansud-mcr-backup-${today()}.json`, 'application/json', JSON.stringify(db, null, 2)); };
