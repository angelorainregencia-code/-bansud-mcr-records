'use strict';
Fm.login = async function (form) {
  const email = form.elements.u.value.trim(), password = form.elements.p.value;
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) { toast(/Invalid login/i.test(error.message) ? 'Wrong email or password.' : error.message, 'bad'); return; }
  await startSession(data.user);
  render();
};
