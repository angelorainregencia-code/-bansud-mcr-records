'use strict';
/* Unit tests for small pure functions. One failing line points at one file under src/.
 * Run:  npm run test:units */
const { loadApp } = require('./helpers/load-app');
const { w, errors } = loadApp();
const run = code => w.eval(code);          // evaluates in the app's global scope
let fails = 0;
const eq = (actual, expected, label) => {
  const good = JSON.stringify(actual) === JSON.stringify(expected);
  console.log((good ? 'PASS ' : 'FAIL ') + label + (good ? '' : `  expected ${JSON.stringify(expected)} got ${JSON.stringify(actual)}`));
  if (!good) fails++;
};

// utils
eq(run('pad(7, 4)'), '0007', 'utils/pad');
eq(run('esc(`<b onclick="x">&\'`)'), '&lt;b onclick=&quot;x&quot;&gt;&amp;&#39;', 'utils/esc');
eq(run('csvCell(\'a,b\')'), '"a,b"', 'utils/csvCell comma');
eq(run('csvCell(\'say "hi"\')'), '"say ""hi"""', 'utils/csvCell quotes');
eq(run('csvCell(null)'), '', 'utils/csvCell null');
eq(run('initials("MCR Staff")'), 'MS', 'utils/initials');
eq(run('avg([1,2,3])'), 2, 'utils/avg');
eq(run('avg([])'), null, 'utils/avg empty');
eq(run('fmtDur(30*60000)'), '30 min', 'utils/fmtDur minutes');
eq(run('fmtDur(5*36e5)'), '5.0 hours', 'utils/fmtDur hours');
eq(run('fmtDur(72*36e5)'), '3.0 days', 'utils/fmtDur days');
eq(run('fmtDur(null)'), '—', 'utils/fmtDur null');
eq(run('PHONE.test("09171234567")'), true, 'config/app PHONE ok');
eq(run('PHONE.test("0917123")'), false, 'config/app PHONE short');

// state
run('db.cases = [{ id: "a", lcrNo: "2026-0001" }, { id: "b", lcrNo: "2026-0002" }]');
eq(run('suggestLcr()'), `${new Date().getFullYear()}-0003`, 'state/cases/suggestLcr');
eq(run('lcrTaken("2026-0001")'), true, 'state/cases/lcrTaken used');
eq(run('lcrTaken("2099-0001")'), false, 'state/cases/lcrTaken free');
eq(run('lcrTaken("2026-0001", "a")'), false, 'state/cases/lcrTaken ignores itself');
eq(!!run('can("mcr")'), false, 'state/auth/can false when signed out');
eq(run('caseToRow({ name: "A", sex: "", age: "5", civil: "", dod: "2026-01-01", tod: "", place: "", barangay: "Malo", cause: "" }, { name: "", rel: "", contact: "0917" })'),
  { d_name: 'A', d_sex: null, d_age: '5', d_civil: null, d_dod: '2026-01-01', d_tod: null, d_place: null, d_barangay: 'Malo', d_cause: null, r_name: null, r_rel: null, r_contact: '0917' }, 'state/api/caseToRow empty -> null');
const cf = run('caseFromRow({ id: "x", tracking_id: "T", status: "MHO_VERIFIED", legacy: false, d_name: "N", d_dod: "2026-01-01", d_tod: "03:30:00", mho_decision: "verified", mho_officer: "Dr", mho_ts: "t", lcr_no: null, case_events: [{ id: 2, ts: "2026-01-02", by_name: "B", action: "two" }, { id: 1, ts: "2026-01-01", by_name: null, action: "one" }], documents: [{ kind: "k", file_name: "a", created_at: "1" }, { kind: "k", file_name: "b", created_at: "2" }] })');
eq([cf.deceased.tod, cf.mho.decision, cf.history.map(h => h.action), cf.history[0].by, cf.docs.map(x => x.name), cf.reg], ['03:30', 'VERIFIED', ['one', 'two'], 'System', ['b'], null], 'state/api/caseFromRow');

// stage track
const st = s => run(`stageState({ status: "${s}" })`);
eq(st('INTAKE_LOGGED'), { done: [true, false, false, false], cur: 1, stop: -1 }, 'ui/components/stageState logged');
eq(st('PENDING_MHO_REVIEW'), { done: [true, true, false, false], cur: 2, stop: -1 }, 'ui/components/stageState pending');
eq(st('RETURNED_TO_MCR'), { done: [true, false, false, false], cur: 1, stop: 1 }, 'ui/components/stageState returned');
eq(st('REGISTERED_AND_ARCHIVED'), { done: [true, true, true, true], cur: -1, stop: -1 }, 'ui/components/stageState archived');

eq(errors, [], 'no script errors while loading');
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
process.exit(fails ? 1 : 0);
