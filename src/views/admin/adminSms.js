'use strict';
function adminSms() {
  const rows = [...db.sms].reverse().map(m => `<tr><td class="small">${fmt(m.ts)}</td><td>${esc(m.to)}</td><td>${esc(m.text)}</td><td><span class="badge ${m.status === 'SENT' ? 'ok' : m.status === 'FAILED' ? 'bad' : 'warn'}">${esc(m.status)}</span></td></tr>`).join('');
  return `<div class="card"><p class="muted" style="margin-top:0">Messages are queued here when a case changes stage. They are only delivered once the Semaphore sender (a Supabase Edge Function) is set up. The API key stays on the server.</p>
  ${rows ? `<div class="tablewrap"><table><thead><tr><th>Time</th><th>To</th><th>Message</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="empty"><b>No messages yet</b>Messages appear here when a case changes stage.</div>'}</div>`;
}
