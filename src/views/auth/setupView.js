'use strict';
/* Shown instead of the sign-in page when src/config/supabase.js still has the placeholder key. */
function setupView() {
  return `<div class="landing login"><section class="lhero"><div class="lcopy">
    <h1>Almost <em>connected</em></h1>
    <p class="lead">Open <code>src/config/supabase.js</code> and replace <code>PASTE_PUBLISHABLE_KEY_HERE</code> with the publishable key from Supabase (Project Settings → API Keys). Then reload this page.</p>
    <p class="strong">Use the publishable key only. Never the secret key.</p>
  </div></section></div>`;
}
