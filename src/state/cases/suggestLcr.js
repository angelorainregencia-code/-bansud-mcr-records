'use strict';
function suggestLcr() {
  const y = year();
  const used = db.cases.filter(c => c.lcrNo && c.lcrNo.startsWith(y + '-')).map(c => parseInt(c.lcrNo.split('-')[1], 10) || 0);
  return `${y}-${pad(Math.max(0, ...used) + 1, 4)}`;
}
