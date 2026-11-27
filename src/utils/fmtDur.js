'use strict';
const fmtDur = ms => {
  if (ms == null || isNaN(ms)) return '—';
  const h = ms / 36e5;
  if (h < 1) return Math.max(1, Math.round(ms / 6e4)) + ' min';
  if (h < 48) return h.toFixed(1) + ' hours';
  return (h / 24).toFixed(1) + ' days';
};
