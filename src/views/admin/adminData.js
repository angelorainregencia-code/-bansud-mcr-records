'use strict';
function adminData() {
  return `<div class="card"><p class="muted" style="margin-top:0">Records are stored in Supabase. Turn on backups in your Supabase project (Database → Backups). This button also saves a JSON copy of what you can see here.</p>
  <div class="row"><button class="btn" data-act="export">Export JSON copy</button></div></div>`;
}
