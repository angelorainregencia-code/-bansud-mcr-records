'use strict';
/* The deceased + reporter form values -> database columns. */
function caseToRow(d, r) {
  return {
    d_name: d.name, d_sex: d.sex || null, d_age: d.age || null, d_civil: d.civil || null, d_dod: d.dod, d_tod: d.tod || null,
    d_place: d.place || null, d_barangay: d.barangay || null, d_cause: d.cause || null,
    r_name: r.name || null, r_rel: r.rel || null, r_contact: r.contact || null
  };
}
