'use strict';
function render() {
  const app = $('#app');
  if (!S.user) { app.innerHTML = loginView(); return; }
  if (!S.view) S.view = NAV[S.user.role][0][0];
  const nav = NAV[S.user.role].map(([k, l]) => { const n = navBadge(k); return `<button class="${k === S.view ? 'on' : ''}" data-act="nav" data-view="${k}" ${k === S.view ? 'aria-current="page"' : ''}>${icon(k)}<span>${l}</span>${n ? `<em class="nb">${n}</em>` : ''}</button>`; }).join('');
  const cta = S.user.role === 'mcr' && S.view !== 'new' ? `<button class="btn pill" data-act="nav" data-view="new">Log new death ${ARROW}</button>` : '';
  app.innerHTML = `
    <div class="shell">
      <aside class="side">
        <div class="topbar brand">${MARK}<b>Bansud Records</b></div>
        <div class="uspanel"><i class="av">${esc(initials(S.user.name))}</i><div><b>${esc(S.user.name)}</b><span>${ROLES[S.user.role]}</span></div></div>
        <form class="sside" data-form="sidesearch"><input name="q" placeholder="Search name or tracking ID" aria-label="Search records"><button aria-label="Search">${icon('search')}</button></form>
        <nav class="nav" aria-label="Main">${nav}</nav>
        <a href="#" class="signout" data-act="logout">Sign out</a>
      </aside>
      <div class="scrim" data-act="toggle-side"></div>
      <div class="content">
        <header class="mtop"><button class="burger" data-act="toggle-side" aria-label="Open menu">${icon('list')}</button><nav class="crumbs" aria-label="Breadcrumb">Home <span>/</span> <b>${esc(crumb())}</b></nav><div class="mtop-r"><button class="btn sec sm" data-act="refresh" aria-label="Refresh data">Refresh</button>${cta}</div></header>
        <main>
          <div class="notice"><b>Pilot.</b> Records are stored in Supabase. Confirm the Data Privacy Act (RA 10173) requirements with the municipality before entering real records.</div>
          ${pageHead()}
          ${viewBody()}
        </main>
      </div>
    </div>`;
  afterRender();
}
