'use strict';
const ICONS = {
  list: '<path d="M4 6h16M4 12h16M4 18h10"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  check: '<path d="M5 12l4 4 10-10"/>', archive: '<path d="M4 5h16v4H4zM6 9v10h12V9M10 13h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>', chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  msg: '<path d="M4 5h16v11H9l-5 4z"/>', log: '<path d="M6 4h12v16H6zM9 9h6M9 13h6"/>', db: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3 3 7 3s7-1.3 7-3V6"/>'
};

const SB = {
  file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  undo: '<path d="M9 7 4 12l5 5M4 12h9a6 6 0 0 1 0 8h-3"/>',
  archive: '<path d="M4 5h16v4H4zM6 9v10h12V9M10 13h4"/>',
  folder: '<path d="M3 6h7l2 2h9v11H3z"/>'
};
