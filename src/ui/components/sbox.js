'use strict';
const sbox = (n, label, color, ic, status) => `<div class="sbox ${color}"><div class="sbox-in"><b>${n}</b><span>${esc(label)}</span><svg class="sbox-ic" viewBox="0 0 24 24" aria-hidden="true">${SB[ic]}</svg></div><button class="sbox-more" data-act="more" data-status="${status || ''}">More info ${MORE}</button></div>`;
