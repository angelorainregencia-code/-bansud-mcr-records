'use strict';
A['export-csv'] = function () {
  const head = ['Tracking ID', 'Registry number', 'Name', 'Sex', 'Age', 'Date of death', 'Barangay', 'Place of death', 'Cause of death', 'Status', 'Date registered'];
  const lines = [head, ...S.results.map(C).filter(Boolean).map(c => [c.trackingId, c.lcrNo || '', c.deceased.name, c.deceased.sex, c.deceased.age, c.deceased.dod, c.deceased.barangay, c.deceased.place, c.deceased.cause, STATUS[c.status][0], c.reg ? c.reg.regDate : ''])];
  download(`bansud-death-records-${today()}.csv`, 'text/csv', '\ufeff' + lines.map(l => l.map(csvCell).join(',')).join('\r\n'));
};
