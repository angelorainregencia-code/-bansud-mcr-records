'use strict';
/* A small in-memory stand-in for the parts of supabase-js the app uses, with the same rules as supabase/schema.sql
 * (roles, workflow functions, unique registry numbers, audit events, queued SMS). It tests the app's wiring.
 * The SQL itself was tested separately against a real Postgres. */
function createFake() {
  const t = { profiles: [], cases: [], case_events: [], documents: [], sms_log: [] };
  const logins = {}, files = {};
  let uid = null, nid = 0, counter = 0, eid = 0, sid = 0;
  const clone = x => JSON.parse(JSON.stringify(x));
  const now = () => new Date().toISOString();
  const err = (message, code) => ({ data: null, error: { message, code } });
  const me = () => t.profiles.find(p => p.id === uid && p.active && p.role !== 'pending') || null;
  const role = () => (me() || {}).role || null;
  const myName = () => { const p = t.profiles.find(x => x.id === uid); return p ? (p.full_name || p.username) : 'unknown'; };
  const event = (case_id, action, note) => t.case_events.push({ id: ++eid, case_id, ts: now(), by_name: myName(), action, note: note || null });
  const queue = (c, body) => { if (c.r_contact) t.sms_log.push({ id: ++sid, case_id: c.id, created_at: now(), to_number: c.r_contact, body, status: 'queued' }); };
  const EDIT = ['d_name', 'd_sex', 'd_age', 'd_civil', 'd_dod', 'd_tod', 'd_place', 'd_barangay', 'd_cause', 'r_name', 'r_rel', 'r_contact'];

  function rpc(name, a) {
    const c = t.cases.find(x => x.id === (a.p_id || a.p_case));
    const r = role();
    if (name === 'send_to_mho') {
      if (!['mcr', 'admin'].includes(r)) return err('Only the MCR can hand over a folder.');
      if (!c) return err('Case not found.');
      if (!['INTAKE_LOGGED', 'RETURNED_TO_MCR'].includes(c.status)) return err(`This case is ${c.status} and cannot be handed over.`);
      Object.assign(c, { status: 'PENDING_MHO_REVIEW', sent_at: now(), verified_at: null, mho_decision: null, mho_officer: null, mho_notes: null, mho_ts: null });
      event(c.id, 'Handed to MHO'); return { data: null, error: null };
    }
    if (name === 'mho_decide') {
      if (!['mho', 'admin'].includes(r)) return err('Only the MHO can review.');
      if (!c) return err('Case not found.');
      if (c.status !== 'PENDING_MHO_REVIEW') return err(`This case is not waiting for MHO review (${c.status}).`);
      if (a.p_decision === 'verify') {
        if (!a.p_signed) return err('Confirm that the paper certificate is signed first.');
        Object.assign(c, { status: 'MHO_VERIFIED', mho_decision: 'verified', mho_officer: myName(), mho_notes: a.p_notes, mho_ts: now(), verified_at: now() });
        event(c.id, 'MHO verified', a.p_notes);
        queue(c, `Bansud MCR: the death record ${c.tracking_id} was verified by the Municipal Health Office.`);
      } else if (a.p_decision === 'return') {
        if (!(a.p_notes || '').trim()) return err('Write a note explaining what to fix.');
        Object.assign(c, { status: 'RETURNED_TO_MCR', mho_decision: 'returned', mho_officer: myName(), mho_notes: a.p_notes, mho_ts: now() });
        event(c.id, 'MHO returned to MCR', a.p_notes);
      } else return err('Decision must be verify or return.');
      return { data: null, error: null };
    }
    if (name === 'mcr_register') {
      if (!['mcr', 'admin'].includes(r)) return err('Only the MCR can register.');
      if (!c) return err('Case not found.');
      if (c.status !== 'MHO_VERIFIED') return err(`The MHO must verify this case first (now: ${c.status}).`);
      if (!a.p_signed) return err('Confirm the paper is signed and entered in the registry book.');
      if (!(a.p_lcr_no || '').trim()) return err('Registry number is required.');
      if (!a.p_reg_date || a.p_reg_date < c.d_dod) return err('Registration date cannot be before the date of death.');
      if (a.p_reg_date > now().slice(0, 10)) return err('Registration date cannot be in the future.');
      if (t.cases.some(x => x.id !== c.id && (x.lcr_no || '').toLowerCase() === a.p_lcr_no.trim().toLowerCase())) return err(`Registry number ${a.p_lcr_no} is already used.`);
      Object.assign(c, { status: 'REGISTERED_AND_ARCHIVED', lcr_no: a.p_lcr_no.trim(), reg_date: a.p_reg_date, reg_registrar: myName(), reg_notes: a.p_notes, reg_ts: now(), reg_at: now() });
      event(c.id, 'Registered and archived', 'Registry no. ' + c.lcr_no);
      queue(c, `Bansud MCR: the death record ${c.tracking_id} is registered.`);
      return { data: null, error: null };
    }
    if (name === 'add_scan') {
      if (!['mcr', 'admin'].includes(r)) return err('Only the MCR can attach scans.');
      if (!c) return err('Case not found.');
      t.documents.push({ id: 'd' + (++nid), case_id: c.id, kind: a.p_kind, file_name: a.p_name, size_bytes: a.p_size, mime: a.p_mime, storage_path: a.p_path, created_at: now() });
      event(c.id, 'Scan attached', a.p_name); return { data: null, error: null };
    }
    return err('unknown function ' + name);
  }

  class Q {
    constructor(table) { this.table = table; this.op = 'select'; this.f = []; this.mode = 'many'; }
    select() { return this; }
    insert(row) { this.op = 'insert'; this.row = row; return this; }
    update(row) { this.op = 'update'; this.row = row; return this; }
    eq(k, v) { this.f.push([k, v]); return this; }
    order(k, o) { this.ord = [k, !(o && o.ascending === false)]; return this; }
    range(a, b) { this.rng = [a, b]; return this; }
    limit(n) { this.lim = n; return this; }
    single() { this.mode = 'single'; return this; }
    maybeSingle() { this.mode = 'maybe'; return this; }
    then(res, rej) { return Promise.resolve().then(() => this.exec()).then(res, rej); }
    pick(rows) {
      let out = rows.filter(x => this.f.every(([k, v]) => x[k] === v));
      if (this.ord) { const [k, asc] = this.ord; out = out.slice().sort((a, b) => (String(a[k]).localeCompare(String(b[k]))) * (asc ? 1 : -1)); }
      if (this.rng) out = out.slice(this.rng[0], this.rng[1] + 1);
      if (this.lim) out = out.slice(0, this.lim);
      return out;
    }
    done(rows) {
      rows = clone(rows);
      if (this.mode === 'single') return rows.length === 1 ? { data: rows[0], error: null } : err('Row not found');
      if (this.mode === 'maybe') return { data: rows[0] || null, error: null };
      return { data: rows, error: null };
    }
    exec() {
      if (!uid) return err('JWT required', '42501');
      const tb = this.table, r = role();
      if (tb === 'profiles') {
        if (this.op === 'update') {
          if (r !== 'admin') return this.done([]);
          const hit = this.pick(t.profiles); hit.forEach(p => Object.assign(p, this.row)); return this.done(hit);
        }
        return this.done(this.pick(t.profiles.filter(p => r || p.id === uid)));
      }
      if (!r) return this.done([]);
      if (tb === 'sms_log') return r === 'admin' ? this.done(this.pick(t.sms_log)) : this.done([]);
      if (tb === 'cases') {
        if (this.op === 'insert') {
          const x = this.row;
          if (!['mcr', 'admin'].includes(r)) return err('new row violates row-level security policy for table "cases"', '42501');
          const legacy = !!x.legacy, okIntake = x.status === 'INTAKE_LOGGED' && !legacy && !x.lcr_no;
          const okLegacy = x.status === 'REGISTERED_AND_ARCHIVED' && legacy && x.lcr_no && x.reg_date;
          if (!(okIntake || okLegacy)) return err('new row violates row-level security policy for table "cases"', '42501');
          if (x.reg_date && x.reg_date < x.d_dod) return err('violates check constraint "reg_date_not_before_death"', '23514');
          if (x.lcr_no && t.cases.some(c => (c.lcr_no || '').toLowerCase() === x.lcr_no.toLowerCase())) return err('duplicate key value violates unique constraint "cases_lcr_no_uniq"', '23505');
          const y = new Date().getFullYear(); counter++;
          const row = { id: 'c' + (++nid), tracking_id: `BSD-DR-${y}-${String(counter).padStart(5, '0')}`, created_at: now(), created_by: uid, legacy, sample: false, ...x };
          if (row.d_tod && row.d_tod.length === 5) row.d_tod += ':00';
          t.cases.push(row);
          if (legacy) event(row.id, 'Past record encoded', row.tracking_id);
          else { event(row.id, 'Intake logged', row.tracking_id); queue(row, `Bansud MCR: the death record ${row.tracking_id} was received.`); }
          return this.done([row]);
        }
        if (this.op === 'update') {
          const hit = this.pick(t.cases).filter(c => ['mcr', 'admin'].includes(r) && ['INTAKE_LOGGED', 'RETURNED_TO_MCR'].includes(c.status));
          if (Object.keys(this.row).some(k => !EDIT.includes(k))) return err('permission denied for table cases', '42501');
          hit.forEach(c => { const before = JSON.stringify(c); Object.assign(c, this.row); if (JSON.stringify(c) !== before) event(c.id, 'Details edited'); });
          return this.done(hit);
        }
        const rows = this.pick(t.cases).map(c => ({ ...c, case_events: t.case_events.filter(e => e.case_id === c.id), documents: t.documents.filter(d => d.case_id === c.id) }));
        return this.done(rows);
      }
      return err('unknown table ' + tb);
    }
  }

  return {
    t, files,
    addUser(email, password, rl, name, active = true) {
      const id = 'u' + (++nid); logins[email] = { id, password };
      t.profiles.push({ id, username: email.split('@')[0], full_name: name, role: rl, phone: null, active, created_at: now() }); return id;
    },
    from: tb => new Q(tb),
    rpc: (n, a) => Promise.resolve(rpc(n, a)),
    auth: {
      getSession: async () => ({ data: { session: uid ? { user: { id: uid } } : null } }),
      signInWithPassword: async ({ email, password }) => { const u = logins[email]; if (!u || u.password !== password) return err('Invalid login credentials'); uid = u.id; return { data: { user: { id: u.id } }, error: null }; },
      signOut: async () => { uid = null; return { error: null }; }
    },
    storage: { from: () => ({
      upload: async (path, file) => { if (!['mcr', 'admin'].includes(role())) return err('new row violates row-level security policy'); files[path] = file.name; return { data: { path }, error: null }; },
      createSignedUrl: async path => ({ data: { signedUrl: 'https://signed.example/' + path }, error: null })
    }) }
  };
}
module.exports = { createFake };
