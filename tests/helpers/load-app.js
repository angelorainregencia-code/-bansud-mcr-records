'use strict';
/* Loads the real app (index.html + every file in src/manifest.js) into a fresh jsdom window.
 * Files run as classic scripts in manifest order, exactly like the browser, so the tests
 * exercise the same code and the same load order. Script errors are collected in `errors`. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { JSDOM, VirtualConsole } = require('jsdom');

const ROOT = path.join(__dirname, '..', '..');

function loadApp(opts = {}) {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
    .replace(/<script[^>]*><\/script>/g, '').replace(/<link[^>]*>/g, '');
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', e => errors.push(e.detail && e.detail.message ? e.detail.message : e.message));
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true, virtualConsole });
  const w = dom.window;
  w.confirm = () => true;
  if (opts.fake) w.supabase = { createClient: () => opts.fake };   // stands in for the CDN script

  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src', 'manifest.js'), 'utf8'), sandbox);
  for (const rel of sandbox.window.BR_FILES) {
    const s = w.document.createElement('script');
    let code = fs.readFileSync(path.join(ROOT, 'src', rel), 'utf8');
    if (opts.fake && rel === 'config/supabase.js') code = code.replace('PASTE_PUBLISHABLE_KEY_HERE', 'test-key');
    s.textContent = code + `\n//# sourceURL=src/${rel}`;
    w.document.head.appendChild(s);
  }
  return { dom, w, errors, files: sandbox.window.BR_FILES };
}

module.exports = { loadApp };
