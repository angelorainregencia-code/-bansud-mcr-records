'use strict';
/* App start: check the config, restore a saved sign-in if there is one, then draw the screen. */
async function boot() {
  if (!sb || /^PASTE/.test(SUPABASE_KEY)) { $('#app').innerHTML = setupView(); return; }
  $('#app').innerHTML = '<div class="bootmsg">Loading…</div>';
  const { data } = await sb.auth.getSession();
  if (data && data.session) await startSession(data.session.user);
  render();
}
