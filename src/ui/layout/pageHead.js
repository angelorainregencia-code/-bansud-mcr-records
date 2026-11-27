'use strict';
function pageHead() {
  const t = S.view === 'queue' ? QTITLES[S.user.role] : TITLES[S.view];
  return t ? `<div class="pagehead"><h2>${esc(t[0])}</h2><p>${esc(t[1])}</p></div>` : '';
}
