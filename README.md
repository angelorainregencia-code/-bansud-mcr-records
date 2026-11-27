# Bansud MCR Death Records: workflow tracking and record retrieval

A web app for the Municipal Civil Registrar (MCR) and Municipal Health Office (MHO) of Bansud, Oriental Mindoro.

**The signed paper certificate stays the legal document.** Philippine law requires handwritten signatures, so this system does not replace paper. It does two things:

1. Shows where each paper folder is (MCR → MHO → MCR) without phone calls or manual follow-ups.
2. Makes every death record searchable in seconds, instead of paging through logbooks and binders.

Plain HTML/CSS/JS with Supabase (Postgres, login, file storage). No build step.

## Run it

1. Do the Supabase setup below (once).
2. Open the folder with VS Code **Live Server** (or deploy to GitHub Pages). Double-clicking `index.html` no longer works, because the app now talks to a server.
3. The QR image needs internet once for the QR library on cdnjs. Without it the cover sheet shows the tracking ID in text.

## Supabase setup (once)

1. Supabase → Authentication → Providers → Email: turn **off** "Allow new users to sign up".
2. SQL Editor: paste and run `supabase/schema.sql`. (If you ran an older copy of it, run `supabase/patch-01-scans-and-edits.sql` instead.)
3. Authentication → Users → Add user, for yourself. Then run the admin `update` at the bottom of `schema.sql` with your email.
4. Put the project URL and the **publishable** key in `src/config/supabase.js`. Never the secret key.
5. Sign in, open Users, and approve the MCR and MHO accounts (create them in Supabase first, then press Refresh).

Roles are enforced by the database (row-level security and the `send_to_mho`, `mho_decide`, `mcr_register` functions), not just by the screen.

## Workflow

| Status | Meaning | Who moves it |
|---|---|---|
| `INTAKE_LOGGED` | MCR encoded the death. Tracking ID and QR cover sheet created for the paper folder. | MCR |
| `PENDING_MHO_REVIEW` | MCR handed the folder to the MHO. | MCR |
| `MHO_VERIFIED` | Health officer signed the paper certificate, then marked it verified. Family gets an SMS. | MHO |
| `RETURNED_TO_MCR` | Health officer sent it back with a note (for example, incomplete cause of death). MCR fixes and hands over again. | MHO |
| `REGISTERED_AND_ARCHIVED` | MCR signed, assigned the registry number, and archived it. Family gets an SMS. | MCR |

The MHO can't mark a case verified until they confirm the paper is signed. The MCR can't register one until they confirm the paper is signed and recorded. Registry numbers must be unique, and the registration date can't be before the date of death.

## Modules

- **Intake (MCR):** encode the death, print the cover sheet (QR carries the tracking ID).
- **Review queue (MHO):** folders waiting for a signature, oldest first, with a one-click verified or return.
- **Search and retrieval (everyone):** name or tracking ID, registry number, barangay, date range, cause of death, status. Results update as you type. MCR and admin can download results as CSV. "Scan" reads the QR on a cover sheet with the phone camera where the browser supports it.
- **Add past record (MCR):** encode deaths already registered on paper, with an optional scan of the signed certificate, so the archive grows and old records become searchable.
- **Overview:** open cases by stage, average turnaround (MCR → MHO verified, verified → registered, logged → registered), and deaths by barangay. The turnaround figures give you baseline data for your study.
- **SMS:** the family representative is texted when a case is logged, verified and registered. Messages never include the cause of death.
- **Admin:** users, SMS outbox, audit trail of every action, JSON backup and restore.

## What is still not done (read before real use)

1. **SMS is queued, not sent.** Messages land in the `sms_log` table (Admin → SMS outbox). Sending needs a Supabase Edge Function that calls Semaphore, with the API key in the function's secrets. Never in browser code.
2. **Accounts are created in Supabase** (Authentication → Users), then approved in the app's Users page. The browser cannot create logins safely.
3. **Search loads all records into the browser** (fine for thousands). For very large archives, move search to the database (the trigram indexes are already there).
4. **Scans** are limited to JPG, PNG or PDF up to 5 MB, in a private bucket, opened through 60-second signed links.
5. **Data privacy:** this holds sensitive personal data. Plan for the Data Privacy Act (RA 10173): access controls, retention, consent notices, backups, and who may see cause of death. Ask the municipality or DICT whether hosting abroad is allowed.
6. **The cover sheet is a template.** Replace it with the layout the MCR office wants.

## Project structure: one function per file

Every function has its own file, named after the function, inside a folder for its feature. When something breaks, the file name in the error is the function to fix.

```
index.html              page shell: loads styles/main.css, then src/manifest.js and src/loader.js
styles/                 CSS split by section (00-tokens-base … 99-responsive-print); main.css imports them in order
src/
  manifest.js           load order of every file below
  loader.js             loads the files in order; shows a red banner naming any file that fails
  main.js               starts the app
  config/               constants: roles, statuses, nav menu, barangays, page titles
  utils/                small helpers, one per file (esc, pad, fmtDur, csvCell …)
  debug/                reportError, guard (name the failing handler in the banner)
  state/                data and session: db (in-memory copy), session (S)
    api/                everything that talks to Supabase: client, loadAll, reloadCase, caseFromRow, caseToRow, fail
    cases/              C (find a case), suggestLcr, lcrTaken, countBy
    auth/               can
  ui/                   icons/, feedback/ (toast, modals), components/ (badge, stepper, caseTable …), layout/
  views/                what the screen shows: shell/, auth/, queues/, cases/, overview/, search/, admin/
  features/             logic that is more than one click: workflow/ (mhoDecide, mcrRegister, uploadScan …), session/ (boot, startSession), admin/, scanner/
  actions/              one file per button (data-act): auth/, navigation/, cases/, search/, admin/
  forms/                one file per form (data-form): auth/, cases/, search/, admin/
  events/               the five document listeners: click, submit, input, change, keydown
tools/                  check-structure.js, function-map.js
supabase/               schema.sql (run once) and patches
tests/                  workflow.test.js (full flow against a fake Supabase), units.test.js, helpers/fake-supabase.js
FUNCTION-MAP.md         every file, what it calls, and which view triggers it
```

Everything is plain scripts sharing one global scope, so the app still opens by double-clicking `index.html` (browsers block ES modules from disk).

## Debugging

**From a symptom to the file**
1. A button does nothing → find its `data-act` in `FUNCTION-MAP.md` (or in the view that renders it). The handler is `src/actions/<group>/<data-act>.js`. A form is `src/forms/<group>/<data-form>.js`.
2. Wrong text or layout on a screen → the view is under `src/views/`. Shared pieces (the stage track, case table, stat boxes) are under `src/ui/components/`.
3. Wrong data after an action → the logic is in `src/features/workflow/` or the action file; data helpers are in `src/state/`.
4. Wrong styling → `styles/`, one file per section.

**While the app runs**
- A red banner at the bottom names the failing handler and its file and line, for example `Error in action "handover": … at src/actions/cases/handover.js:3`. A missing file shows `Could not load src/…`.
- Open `index.html?debug` to log every click action and form submit to the browser console, and warn when a button has no handler.
- In the console, `BPL.S` is the session state, `BPL.getDb()` is the loaded data and `BPL.sb` is the Supabase client (try `await BPL.sb.from('cases').select('*').limit(1)`). Every top-level function is global, so you can call it directly, for example `runSearch()` or `stageState(BPL.getDb().cases[0])`.
- Errors from the server show as a red toast with the database's message. Open the browser Network tab to see the failing request.

**Tools** (need Node; run once `npm install` for the tests)
- `npm run check` : every listed file exists and parses, no duplicate globals, every `data-act` and `data-form` has a handler, nothing is missing from the manifest.
- `npm run map` : rewrites `FUNCTION-MAP.md`.
- `npm run test:units` : small helpers, one line per file.
- `npm test` : the whole workflow, with the same files and load order as the browser.
- `npm run test:all` : all three.

**Adding or changing a function**
1. Create `src/<folder>/<name>.js`. Start it with `'use strict';`.
2. For a button, set `A['name'] = function (dataset, element, event) { … };` and use `data-act="name"` in the markup. For a form, `Fm['name'] = function (form) { … };` with `data-form="name"`.
3. List the file in `src/manifest.js`, after the files it needs while loading (config → utils → state → ui → features → views → actions → forms → events → main).
4. Run `npm run check`, then `npm run map`.

## Files

See the structure above. `FUNCTION-MAP.md` is generated; do not edit it by hand.
