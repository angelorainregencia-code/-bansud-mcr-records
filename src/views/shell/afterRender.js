'use strict';
function afterRender() {
  if (S.view === 'search') {
    const f = $('form[data-form="search"]');
    if (f && S.preset) { Object.entries(S.preset).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; }); S.preset = null; }
    runSearch();
  }
}
