/* Loads every file listed in manifest.js, in order, as ordinary scripts (so the app also
 * works when index.html is opened straight from disk, where ES modules are blocked).
 *
 * Debugging help:
 *  - A file that is missing or fails to load shows a red banner naming the path.
 *  - Any runtime error shows its file and line (files are named after their function).
 *  - Open index.html?debug to log every click action and form submit to the console.
 */
(function () {
  'use strict';

  window.BR_TRACE = /[?&]debug\b/.test(window.location.search);

  function banner(message, detail) {
    var box = document.getElementById('br-error');
    if (!box) {
      box = document.createElement('div');
      box.id = 'br-error';
      box.setAttribute('role', 'alert');
      box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#7f1d1d;color:#fff;' +
        'font:13px/1.45 ui-monospace,Consolas,monospace;padding:10px 14px;max-height:40vh;overflow:auto;white-space:pre-wrap';
      document.body.appendChild(box);
    }
    var line = document.createElement('div');
    line.textContent = message + (detail ? '\n  ' + detail : '');
    box.appendChild(line);
  }

  window.BR_BANNER = banner;

  function short(url) {
    return String(url || '').replace(/^.*\/src\//, 'src/');
  }

  window.addEventListener('error', function (e) {
    if (e.target && e.target !== window && e.target.src) return;   // script load errors are handled below
    if (e.message === 'Script error.') {   // the browser hides details of scripts loaded from disk
      banner('An error happened, but the browser hid the details.', 'Click handlers show their file name anyway. For everything else open the page with VS Code Live Server, or look in the console.');
      return;
    }
    banner('Error: ' + e.message, 'at ' + short(e.filename) + ':' + e.lineno + ':' + e.colno);
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    banner('Unhandled promise error: ' + (r && r.message ? r.message : r), r && r.stack ? r.stack.split('\n').slice(1, 3).join('\n  ') : '');
  });

  var files = window.BR_FILES || [];
  if (!files.length) { banner('src/manifest.js did not load, or lists no files.'); return; }

  files.forEach(function (path) {
    var s = document.createElement('script');
    s.src = 'src/' + path;
    s.async = false;                       // keep the manifest order
    s.onerror = function () {
      banner('Could not load src/' + path, 'Check that the file exists and the path in src/manifest.js is spelled the same.');
    };
    document.head.appendChild(s);
  });
})();
