'use strict';
/* fail(error): if a Supabase call failed, show a readable message and return true. */
function fail(error) {
  if (!error) return false;
  let msg = error.message || 'Something went wrong.';
  if (error.code === '23505' && /lcr_no/.test(msg)) msg = 'That registry number is already used by another record.';
  else if (error.code === '23514' && /reg_date/.test(msg)) msg = 'The registration date cannot be before the date of death.';
  else if (error.code === '42501' || /row-level security/.test(msg)) msg = 'You are not allowed to do that.';
  else if (/Failed to fetch|NetworkError/i.test(msg)) msg = 'Cannot reach the server. Check your internet connection.';
  toast(msg, 'bad');
  return true;
}
