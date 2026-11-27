'use strict';
A.logout = async function () {
  await sb.auth.signOut();
  S.user = null; S.view = null; S.editId = null; db.cases = []; db.users = []; db.sms = [];
  closeModal(); render();
};
