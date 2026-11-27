'use strict';
/* login: landing page with a browser-window sign-in */
function loginView() {
  return `<div class="landing login">
    <header class="lnav"><div class="lbrand">${MARK}<span>Bansud Records</span></div><button class="btn sec" data-act="focus-login">Sign in ${ARROW}</button></header>
    <section class="lhero">
      <div class="lcopy">
        <h1>Death records, <em>tracked</em> from folder to archive</h1>
        <p class="lead">We follow every paper folder between the Municipal Civil Registrar and the Health Office, and find any past record in seconds.</p>
        <p class="strong">The signed paper certificate stays the legal document.</p>
        <button class="btn pill big" data-act="focus-login">Sign in to continue ${ARROW}</button>
        <ol class="lsteps">
          <li><i>1</i>MCR logs the death</li>
          <li><i>2</i>MHO reviews and signs</li>
          <li><i>3</i>MCR registers and archives</li>
        </ol>
      </div>
      <div class="lwin">
        <div class="win">
          <div class="winbar"><i></i><i></i><i></i><div class="url">Bansud Records · sign in</div></div>
          <div class="winbody">
            <h2>Sign in</h2>
            <p class="muted">Use the account your office gave you.</p>
            <form data-form="login">
              <div class="field"><label for="lu">Email</label><input id="lu" name="u" type="email" autocomplete="username" required></div>
              <div class="field"><label for="lp">Password</label><input id="lp" name="p" type="password" autocomplete="current-password" required></div>
              <button class="btn pill big" style="width:100%;justify-content:center">Sign in</button>
            </form>
          </div>
        </div>
        <div class="float"><b>No account yet?</b><div class="small">Ask the system administrator to create one for you.</div></div>
      </div>
    </section>
  </div>`;
}
