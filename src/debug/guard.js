'use strict';
/* guard('action "nav"', fn) returns fn wrapped so that any error, including a rejected
 * promise from an async handler, is reported by reportError() with the handler's name. */
function guard(where, fn) {
  return function (...args) {
    try {
      const out = fn.apply(this, args);
      if (out && typeof out.catch === 'function') out.catch(err => reportError(where, err));
      return out;
    } catch (err) { reportError(where, err); }
  };
}
