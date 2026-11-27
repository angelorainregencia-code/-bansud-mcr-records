'use strict';
/* In-memory copy of the data, filled from Supabase by loadAll(). Views read it directly. */
let db = { users: [], cases: [], sms: [] };
