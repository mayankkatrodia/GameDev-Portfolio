/*
  Receives the quote form (solutions/quote.html). Runs in Google Apps Script and sends from the owner's Gmail.
  Setup steps are in server/README.md. The secret key lives in Script Properties, never in this file.

    step "code": checks the captcha, emails a 6-digit code to the visitor, returns an id
    step "send": checks the code, emails the request to the owner and a copy to the visitor
*/
const OWNER = 'mayankkatrodia@gmail.com';
const CODE_SECONDS = 600;
const MAX_TRIES = 5;
const CODES_PER_HOUR = 3;       // per email address
const RESERVED_EMAILS = 10;     // of Gmail's 100 a day, kept for requests that are already confirmed

function doPost(e) {
  let result;
  try {
    const input = JSON.parse(e.postData.contents);
    result = input.step === 'code' ? sendCode(input) : input.step === 'send' ? sendRequest(input) : { error: 'failed' };
  } catch (err) {
    console.error(err);
    result = { error: 'failed' };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function sendCode(input) {
  const email = String(input.email || '').trim();
  // One plain address only: a comma would let a visitor mail several people.
  if (email.length > 200 || !/^[^\s@,;:<>"()]+@[^\s@,;:<>"()]+\.[^\s@,;:<>"()]+$/.test(email)) return { error: 'email' };
  if (!isHuman(input.token)) return { error: 'captcha' };
  return locked(() => {
    const cache = CacheService.getScriptCache(), rateKey = 'rate:' + email.toLowerCase();
    const sent = Number(cache.get(rateKey)) || 0;
    if (sent >= CODES_PER_HOUR) return { error: 'limit' };
    if (MailApp.getRemainingDailyQuota() <= RESERVED_EMAILS) return { error: 'failed' };
    const id = Utilities.getUuid();
    // The first 12 hex digits of a UUID are random, unlike Math.random() they can't be predicted.
    const code = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % 1e6).padStart(6, '0');
    MailApp.sendEmail({
      to: email, name: 'Mayank Katrodia', subject: code + ' is your code',
      body: 'Your code is ' + code + '. It works for 10 minutes.\n\nEnter it on the quote form to send your request. If you did not ask for this, ignore this email.',
      htmlBody: page('<p>Enter this code on the quote form to send your request:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:20px 0">' + code + '</p><p style="color:#666">It works for 10 minutes. If you did not ask for this, ignore this email.</p>'),
    });
    cache.put(rateKey, String(sent + 1), 3600);
    cache.put('code:' + id, JSON.stringify({ email, code, tries: 0, until: Date.now() + CODE_SECONDS * 1000 }), CODE_SECONDS);
    return { id };
  });
}

function sendRequest(input) {
  const rows = input.rows;
  if (!Array.isArray(rows) || !rows.length || rows.length > 20 || !rows.every((r) => Array.isArray(r) && r.length === 2 && r.every((t) => typeof t === 'string' && t.length <= 2000))) return { error: 'failed' };
  const subject = String(input.subject || 'Project inquiry').replace(/\s+/g, ' ').slice(0, 150);
  const callTime = String(input.callTime || '').slice(0, 120);
  return locked(() => {
    const cache = CacheService.getScriptCache(), key = 'code:' + String(input.id || '').slice(0, 60);
    const saved = JSON.parse(cache.get(key) || 'null');
    if (!saved || Date.now() > saved.until || saved.tries >= MAX_TRIES) return { error: 'expired' };
    if (String(input.code) !== saved.code) {
      saved.tries++;
      cache.put(key, JSON.stringify(saved), Math.max(1, Math.ceil((saved.until - Date.now()) / 1000)));
      return { error: saved.tries >= MAX_TRIES ? 'expired' : 'wrong' };
    }
    MailApp.sendEmail({
      to: OWNER, replyTo: saved.email, name: 'Portfolio quote form', subject,
      body: text(rows) + '\n\nConfirmed email: ' + saved.email,
      htmlBody: page(table(rows) + '<p style="color:#666">Confirmed email: ' + escapeHtml(saved.email) + '. Reply to this message to answer them.</p>'),
    });
    cache.remove(key);
    try {
      // The visitor sees their own time, the owner sees India time.
      const copy = rows.map(([label, value]) => [label, label === 'Call time' && callTime ? callTime : value]);
      const hello = 'Thanks for your request. I’ll read it and reply to you myself. Here is your copy.';
      MailApp.sendEmail({
        to: saved.email, replyTo: OWNER, name: 'Mayank Katrodia', subject: 'I got your request',
        body: hello + '\n\n' + text(copy) + '\n\nMayank Katrodia',
        htmlBody: page('<p>' + hello + '</p>' + table(copy) + '<p>Mayank Katrodia</p>'),
      });
    } catch (err) {
      console.error(err); // The request already arrived, so a failed copy must not look like a failed request.
    }
    return { ok: true };
  });
}

function isHuman(token) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) throw new Error('Add TURNSTILE_SECRET in Project Settings, Script Properties.');
  const response = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'post', payload: { secret, response: token }, muteHttpExceptions: true });
  return JSON.parse(response.getContentText()).success === true;
}

// One at a time, so two quick requests can't both use a code or skip the limits.
function locked(work) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return work(); } finally { lock.releaseLock(); }
}

function escapeHtml(s) { return s.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'); }
function text(rows) { return rows.map((r) => r.join(': ')).join('\n'); }
function table(rows) {
  return '<table style="border-collapse:collapse;width:100%;margin:16px 0">' + rows.map(([label, value]) =>
    '<tr><td style="padding:10px 16px 10px 0;border-bottom:1px solid #e5e5e5;color:#666;vertical-align:top;width:34%">' + escapeHtml(label) + '</td><td style="padding:10px 0;border-bottom:1px solid #e5e5e5;vertical-align:top">' + escapeHtml(value).replace(/\n/g, '<br>') + '</td></tr>').join('') + '</table>';
}
function page(html) {
  return '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#18181b;max-width:560px;border-top:4px solid #ff4d00;padding:20px 4px">' + html + '</div>';
}

// Run this once from the editor. It asks for permission and sends you a test email.
function setup() {
  if (!PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET')) throw new Error('Add TURNSTILE_SECRET in Project Settings, Script Properties.');
  UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'post', muteHttpExceptions: true });
  MailApp.sendEmail(OWNER, 'Quote form is ready', 'The script can send email. Emails left today: ' + MailApp.getRemainingDailyQuota());
}
