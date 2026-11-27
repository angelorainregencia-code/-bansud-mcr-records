#!/usr/bin/env node
/* Checks the project structure. Run from the project folder:  node tools/check-structure.js
 *
 *  - every file listed in src/manifest.js exists and has valid syntax
 *  - every .js file under src/ is listed in the manifest
 *  - no two files declare the same global name (scripts share one global scope)
 *  - every action/form used by data-act / data-form in the code has a handler file
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = path.join(__dirname, '..', 'src');
const problems = [];
const fail = msg => problems.push(msg);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

// manifest
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(SRC, 'manifest.js'), 'utf8'), sandbox, { filename: 'src/manifest.js' });
const listed = sandbox.window.BR_FILES || [];
if (!listed.length) fail('src/manifest.js lists no files');
const dupListed = listed.filter((p, i) => listed.indexOf(p) !== i);
dupListed.forEach(p => fail(`listed twice in manifest: ${p}`));

// existence + syntax
const declared = {};   // global name -> file
const handlers = { act: new Set(), form: new Set() };
const sources = {};
for (const rel of listed) {
  const full = path.join(SRC, rel);
  if (!fs.existsSync(full)) { fail(`listed but missing: src/${rel}`); continue; }
  const code = fs.readFileSync(full, 'utf8');
  sources[rel] = code;
  try { new vm.Script(code, { filename: `src/${rel}` }); }
  catch (e) { fail(`syntax error in src/${rel}: ${e.message}`); continue; }
  // top-level declarations
  for (const m of code.matchAll(/^(?:const|let)\s+([\w$]+)|^(?:async\s+)?function\s+([\w$]+)/gm)) {
    const name = m[1] || m[2];
    if (declared[name]) fail(`global name "${name}" declared in both src/${declared[name]} and src/${rel}`);
    else declared[name] = rel;
  }
  for (const m of code.matchAll(/^A(?:\.([\w$]+)|\['([^']+)'\])\s*=/gm)) handlers.act.add(m[1] || m[2]);
  for (const m of code.matchAll(/^Fm(?:\.([\w$]+)|\['([^']+)'\])\s*=/gm)) handlers.form.add(m[1] || m[2]);
}

// unlisted files
const skip = new Set(['manifest.js', 'loader.js']);
for (const full of walk(SRC)) {
  const rel = path.relative(SRC, full).split(path.sep).join('/');
  if (rel.endsWith('.js') && !skip.has(rel) && !listed.includes(rel)) fail(`file exists but is not in src/manifest.js: src/${rel}`);
}

// handlers referenced from markup
const used = { act: new Set(), form: new Set() };
for (const code of Object.values(sources)) {
  for (const m of code.matchAll(/data-act="([\w-]+)"/g)) used.act.add(m[1]);
  for (const m of code.matchAll(/data-form="([\w-]+)"/g)) used.form.add(m[1]);
}
for (const a of used.act) if (!handlers.act.has(a)) fail(`data-act="${a}" is used but no file under src/actions/ defines A['${a}']`);
for (const f of used.form) if (!handlers.form.has(f)) fail(`data-form="${f}" is used but no file under src/forms/ defines Fm['${f}']`);
for (const a of handlers.act) if (!used.act.has(a)) console.warn(`note: action "${a}" is defined but no markup uses data-act="${a}"`);

if (problems.length) {
  console.error('Structure check FAILED:\n - ' + problems.join('\n - '));
  process.exit(1);
}
console.log(`Structure OK: ${listed.length} files, ${Object.keys(declared).length} globals, ${handlers.act.size} actions, ${handlers.form.size} forms.`);
