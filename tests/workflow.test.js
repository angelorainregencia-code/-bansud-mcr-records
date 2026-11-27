'use strict';
/* End-to-end workflow test against an in-memory stand-in for Supabase (tests/helpers/fake-supabase.js):
 * MCR logs → MHO reviews/returns → MCR edits → MHO verifies → MCR registers → search → admin.
 * Run:  npm test   (needs `npm install` once for jsdom) */
const { loadApp } = require('./helpers/load-app');
const { createFake } = require('./helpers/fake-supabase');
const fake = createFake();
const { w, errors } = loadApp({ fake });
const d = w.document, $ = s => d.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
const act = async (a, sel = '') => { const el = $(`[data-act="${a}"]${sel}`); if (!el) throw new Error('no element ' + a + sel); click(el); await sleep(40); };
const submit = async f => { f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(60); };
const fire = (el, t) => el.dispatchEvent(new w.Event(t, { bubbles: true }));
const db = () => w.BPL.getDb();
const nav = v => act('nav', `[data-view="${v}"]`);
async function login(email, p) { if ($('[data-act="logout"]')) await act('logout'); $('#lu').value = email; $('#lp').value = p; await submit($('form[data-form="login"]')); }
const fill = (f, o) => Object.entries(o).forEach(([k, v]) => { f.elements[k].value = v; });
const base = { name: 'Dela Cruz, Juan P.', age: '72', sex: 'Male', civil: 'Married', dod: '2026-10-24', tod: '03:30', brgy: 'Poblacion', place: 'Home', cause: 'Cardiac arrest', rep: 'Maria Dela Cruz', rel: 'Spouse', contact: '09171234567' };

fake.addUser('mcr@bansud.ph', 'mcrpass1', 'mcr', 'MCR Staff');
fake.addUser('mho@bansud.ph', 'mhopass1', 'mho', 'Dr. Health Officer');
const adminId = fake.addUser('admin@bansud.ph', 'adminpass1', 'admin', 'Administrator');
const newbie = fake.addUser('new@bansud.ph', 'newpass12', 'pending', 'New Person', false);
// 12 past records, as if already imported
[['Reyes, Maria L.', 'Female', 81, 'Widowed', 'Poblacion', 'Pneumonia', '2024-03-14'], ['Santos, Pedro M.', 'Male', 67, 'Married', 'Salcedo', 'Cardiac arrest', '2024-05-02'],
 ['Villanueva, Rosa D.', 'Female', 74, 'Married', 'Alcadesma', 'Stroke', '2024-07-19'], ['Mendoza, Jose R.', 'Male', 59, 'Married', 'Proper Bansud', 'Diabetes complications', '2024-09-30'],
 ['Bautista, Lorna S.', 'Female', 88, 'Widowed', 'Malo', 'Chronic kidney disease', '2024-11-11'], ['Aquino, Ramon T.', 'Male', 45, 'Single', 'Sumagui', 'Vehicular accident', '2025-01-23'],
 ['Cruz, Teresita B.', 'Female', 70, 'Married', 'Conrazon', 'Hypertensive cardiovascular disease', '2025-03-08'], ['Dizon, Antonio P.', 'Male', 77, 'Widowed', 'Poblacion', 'Pneumonia', '2025-05-26'],
 ['Garcia, Luz M.', 'Female', 63, 'Married', 'Rosacara', 'Cancer', '2025-08-04'], ['Ramos, Felipe C.', 'Male', 82, 'Married', 'Bato', 'Cardiac arrest', '2025-10-15'],
 ['Navarro, Elena G.', 'Female', 69, 'Widowed', 'Pag-asa', 'Stroke', '2026-02-02'], ['Torres, Eduardo V.', 'Male', 58, 'Married', 'Manihala', 'Diabetes complications', '2026-04-17']
].forEach(([n, sx, age, civ, b, cause, dod], i) => fake.t.cases.push({ id: 'seed' + i, tracking_id: 'BSD-DR-' + dod.slice(0, 4) + '-9' + String(i).padStart(4, '0'), status: 'REGISTERED_AND_ARCHIVED', created_at: dod + 'T01:00:00Z',
  legacy: true, sample: false, d_name: n, d_sex: sx, d_age: String(age), d_civil: civ, d_dod: dod, d_tod: null, d_place: 'Bansud', d_barangay: b, d_cause: cause, lcr_no: dod.slice(0, 4) + '-' + String(i % 4 + 1).padStart(4, '0') + (i > 3 ? 'x' + i : ''),
  reg_registrar: 'Imported', reg_ts: dod + 'T02:00:00Z', reg_date: dod, reg_at: dod + 'T02:00:00Z' }));
fake.t.cases.forEach((c, i) => { if (c.d_dod.startsWith('2026')) c.lcr_no = '2026-000' + (i === 10 ? 1 : 2); });

(async () => {
  await sleep(50);
  ok($('.landing') && $('#lu').type === 'email', 'signed-out screen asks for an email and password');

  await login('mcr@bansud.ph', 'wrong');
  ok($('.landing') && !db().cases.length, 'wrong password rejected');
  await login('new@bansud.ph', 'newpass12');
  ok($('.landing'), 'account waiting for approval cannot enter');

  // ---- Stage 1: MCR logs a death
  await login('mcr@bansud.ph', 'mcrpass1');
  ok($('.topbar') && $('.nav button.on').textContent.includes('Work queue'), 'MCR lands on work queue');
  ok(db().cases.length === 12, 'cases loaded from the server');
  await nav('new');
  let f = $('form[data-form="case"]'); fill(f, { ...base, contact: '123' }); await submit(f);
  ok(fake.t.cases.length === 12, 'invalid phone rejected');
  f = $('form[data-form="case"]'); fill(f, { ...base, dod: '2099-01-01' }); await submit(f);
  ok(fake.t.cases.length === 12, 'future date of death rejected');
  f = $('form[data-form="case"]'); fill(f, base); await submit(f);
  const cid = fake.t.cases[12] && fake.t.cases[12].id, cur = () => db().cases.find(x => x.id === cid);
  ok(cur() && cur().status === 'INTAKE_LOGGED' && /^BSD-DR-\d{4}-\d{5}$/.test(cur().trackingId), 'logged -> INTAKE_LOGGED ' + (cur() && cur().trackingId));
  ok(cur().deceased.tod === '03:30' && cur().deceased.name === base.name, 'row mapped back to the case shape');
  ok($('.permit') && $('.permit').textContent.includes(cur().trackingId), 'cover sheet opens with tracking ID');
  ok(fake.t.sms_log.length === 1 && !/cardiac/i.test(fake.t.sms_log[0].body), 'intake SMS queued without cause of death');
  ok(cur().history.length === 1 && cur().history[0].action === 'Intake logged', 'audit event recorded');
  await act('close');

  // ---- hand over
  await act('case', `[data-id="${cid}"]`); await act('handover');
  ok(cur().status === 'PENDING_MHO_REVIEW' && cur().sentAt, 'handed over -> PENDING_MHO_REVIEW');

  // ---- MHO: cannot verify without signing, returns with note, MCR edits and resends
  await login('mho@bansud.ph', 'mhopass1');
  ok($('.nav button.on').textContent.includes('Review queue') && !$('[data-view="new"]'), 'MHO sees only review queue and search');
  await act('case', `[data-id="${cid}"]`);
  await act('mho-verify'); ok(cur().status === 'PENDING_MHO_REVIEW', 'verify blocked until signature confirmed');
  await act('mho-return'); ok(cur().status === 'PENDING_MHO_REVIEW', 'return blocked without note');
  $('#dnotes').value = 'Cause of death incomplete'; await act('mho-return');
  ok(cur().status === 'RETURNED_TO_MCR' && cur().mho.decision === 'RETURNED', 'MHO returned');

  await login('mcr@bansud.ph', 'mcrpass1');
  await act('case', `[data-id="${cid}"]`); await act('edit-case');
  f = $('form[data-form="case"]'); ok(f.elements.name.value === base.name, 'edit form prefilled');
  f.elements.cause.value = 'Cardiac arrest due to myocardial infarction'; await submit(f);
  ok(cur().deceased.cause.includes('myocardial') && cur().history.some(h => h.action === 'Details edited'), 'details edited and logged');
  await act('case', `[data-id="${cid}"]`); await act('handover');
  ok(cur().status === 'PENDING_MHO_REVIEW' && !cur().mho, 'resent to MHO, old return note cleared');

  // ---- MHO verifies
  await login('mho@bansud.ph', 'mhopass1');
  await act('case', `[data-id="${cid}"]`); $('#signed').checked = true; await act('mho-verify');
  ok(cur().status === 'MHO_VERIFIED' && cur().verifiedAt && cur().mho.officer === 'Dr. Health Officer', 'MHO verified');
  ok(fake.t.sms_log.some(m => m.body.includes('verified')), 'verified SMS queued');

  // ---- MCR registers: guards
  await login('mcr@bansud.ph', 'mcrpass1');
  await act('case', `[data-id="${cid}"]`);
  ok($('#lcrno').value === `${new Date().getFullYear()}-0003`, 'suggested registry number ' + $('#lcrno').value);
  await act('mcr-register');
  ok(cur().status === 'MHO_VERIFIED', 'register blocked without confirmation');
  $('#signed').checked = true; $('#lcrno').value = '2026-0001'; await act('mcr-register');
  ok(cur().status === 'MHO_VERIFIED', 'duplicate registry number blocked');
  $('#lcrno').value = '2026-0003'; $('#regdate').value = '2026-10-01'; await act('mcr-register');
  ok(cur().status === 'MHO_VERIFIED', 'registration date before death blocked');
  $('#regdate').value = w.eval('new Date().toISOString().slice(0,10)'); await act('mcr-register');
  ok(cur().status === 'REGISTERED_AND_ARCHIVED' && cur().lcrNo === '2026-0003' && cur().reg.registrar === 'MCR Staff', 'registered and archived');
  ok(fake.t.sms_log.length === 3, 'three SMS queued (logged, verified, registered)');

  // ---- scan upload and signed link
  await nav('search'); await act('case', `[data-id="${cid}"]`);
  const input = $('#newscan'); Object.defineProperty(input, 'files', { value: [{ name: 'cert.pdf', size: 1000, type: 'application/pdf' }] });
  await act('save-scan');
  ok(cur().docs.length === 1 && cur().docs[0].name === 'cert.pdf' && Object.keys(fake.files).length === 1, 'scan uploaded to storage and recorded');
  Object.defineProperty($('#newscan'), 'files', { value: [{ name: 'big.pdf', size: 9e6, type: 'application/pdf' }] });
  await act('save-scan'); ok(cur().docs.length === 1, 'scan over 5 MB rejected');
  ok($('[data-act="open-scan"]') && $('[data-act="open-scan"]').dataset.path.startsWith(cid + '/'), 'scan link uses a storage path, not embedded data');
  await act('close');

  // ---- past record (legacy)
  await nav('legacy'); f = $('form[data-form="case"]');
  fill(f, { ...base, name: 'Old, Record A.', dod: '2019-06-01', contact: '', rep: '', rel: '', lcr: '2019-0044', regdate: '2019-06-04' });
  await submit(f);
  const old = db().cases.find(x => x.lcrNo === '2019-0044');
  ok(old && old.status === 'REGISTERED_AND_ARCHIVED' && old.legacy, 'past record archived without contact');
  await nav('legacy'); f = $('form[data-form="case"]'); fill(f, { ...base, name: 'Dup', lcr: '2019-0044', regdate: '2019-06-04', dod: '2019-06-01', contact: '', rep: '', rel: '' }); await submit(f);
  ok(db().cases.filter(x => x.lcrNo === '2019-0044').length === 1, 'duplicate registry number on past record blocked');

  // ---- search
  await nav('search');
  const s = $('form[data-form="search"]'); const q = n => s.elements[n];
  ok($('#result-count').textContent.startsWith('14 records'), 'search lists everything: ' + $('#result-count').textContent);
  q('q').value = 'reyes'; fire(q('q'), 'input'); ok($('#result-count').textContent.startsWith('1 record '), 'name search');
  q('q').value = cur().trackingId; fire(q('q'), 'input'); ok($('#result-count').textContent.startsWith('1 record '), 'tracking ID search');
  q('q').value = ''; q('brgy').value = 'Poblacion'; fire(q('brgy'), 'change'); ok($('#result-count').textContent.startsWith('4 records'), 'barangay filter -> ' + $('#result-count').textContent);
  q('brgy').value = ''; q('from').value = '2025-01-01'; q('to').value = '2025-12-31'; fire(q('to'), 'change'); ok($('#result-count').textContent.startsWith('5 records'), 'date range -> ' + $('#result-count').textContent);
  q('from').value = ''; q('to').value = ''; q('cause').value = 'pneumonia'; fire(q('cause'), 'input'); ok($('#result-count').textContent.startsWith('2 records'), 'cause filter');
  q('cause').value = ''; q('lcr').value = '2019-0044'; fire(q('lcr'), 'input'); ok($('#result-count').textContent.startsWith('1 record '), 'registry number filter');
  q('lcr').value = ''; q('status').value = 'MHO_VERIFIED'; fire(q('status'), 'change'); ok($('#result-count').textContent.startsWith('0 records') && $('#results').textContent.includes('No record matches'), 'status filter + empty state');
  await act('clear-search'); ok($('#result-count').textContent.startsWith('14 records'), 'clear resets filters');
  ok($('[data-act="export-csv"]'), 'MCR can export CSV');

  // ---- overview
  await nav('overview');
  ok($('.barrow') && $('main').textContent.includes('Average turnaround'), 'overview shows turnaround and barangay bars');
  ok(!$('main').textContent.includes('NaN'), 'overview has no NaN');

  // ---- refresh picks up changes made elsewhere
  fake.t.cases.push({ ...fake.t.cases[0], id: 'elsewhere', tracking_id: 'BSD-DR-2026-77777', lcr_no: 'z-1', d_name: 'Added, Elsewhere' });
  await act('refresh'); ok(db().cases.length === 15, 'Refresh loads records added from another computer');

  // ---- MHO cannot export or act on registered
  await login('mho@bansud.ph', 'mhopass1'); await nav('search'); ok(!$('[data-act="export-csv"]'), 'MHO has no CSV export');

  // ---- admin: approve a new account
  await login('admin@bansud.ph', 'adminpass1');
  ok($('.sbox'), 'admin overview renders');
  for (const v of ['search', 'users', 'sms', 'audit', 'data']) { await nav(v); ok($('main .card'), 'admin view ' + v); }
  ok(db().sms.length === 3 && db().users.length === 4, 'admin sees SMS outbox and accounts');
  await nav('users');
  const sel = $(`select[data-user-role="${newbie}"]`); sel.value = 'mcr'; fire(sel, 'change'); await sleep(40);
  await act('toggle-user', `[data-id="${newbie}"]`);
  ok(fake.t.profiles.find(p => p.id === newbie).role === 'mcr' && fake.t.profiles.find(p => p.id === newbie).active, 'admin set role and activated the account');
  ok(!$(`select[data-user-role="${adminId}"]`), 'admin cannot change their own role');
  await login('new@bansud.ph', 'newpass12'); ok($('.topbar'), 'approved person can now sign in');

  // ---- XSS
  await login('mcr@bansud.ph', 'mcrpass1'); await nav('new'); f = $('form[data-form="case"]'); fill(f, { ...base, name: '<img src=x onerror=alert(1)>' }); await submit(f);
  await act('close'); ok(!$('main img') && !$('#modal-root img'), 'injected markup escaped');

  ok(errors.length === 0, 'no script errors while running' + (errors.length ? ': ' + errors.join(' | ') : ''));
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
