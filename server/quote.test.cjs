// Runs quote.gs against stand-ins for Google's services: node --test server/quote.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm'), { randomUUID } = require('crypto');

function load({ human = true, quota = 100, failFor = '' } = {}) {
  const cache = new Map(), mails = [], clock = { now: Date.now() };
  class FakeDate extends Date { static now() { return clock.now; } }
  const context = {
    Date: FakeDate, console: { error() {} },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) ?? null, put: (k, v) => cache.set(k, v), remove: (k) => cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => 'secret' }) },
    UrlFetchApp: { fetch: () => ({ getContentText: () => JSON.stringify({ success: human }) }) },
    Utilities: { getUuid: randomUUID },
    MailApp: { getRemainingDailyQuota: () => quota - mails.length, sendEmail: (m) => { if (m.to === failFor) throw new Error('no'); mails.push(m); } },
    ContentService: { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => t }) },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'quote.gs'), 'utf8'), context);
  const call = (input) => JSON.parse(context.doPost({ postData: { contents: typeof input === 'string' ? input : JSON.stringify(input) } }));
  const ask = (email = 'asha@example.com') => call({ step: 'code', email, token: 't' });
  return { call, ask, mails, clock, codeSent: () => mails.at(-1).subject.slice(0, 6) };
}
const rows = [['Name', 'Asha <b>'], ['Call time', '6:00 pm India time (my time: 7:30 am, New York)']];
const send = (id, code, extra) => ({ step: 'send', id, code, subject: 'Call\r\nBcc: x@y.z', rows, callTime: '7:30 AM (New York time)', ...extra });

test('a confirmed request reaches the owner and the visitor, once', () => {
  const s = load(), { id } = s.ask(), code = s.codeSent();
  assert.match(code, /^\d{6}$/);
  assert.ok(!JSON.stringify(id).includes(code));
  assert.deepEqual(s.call(send(id, code)), { ok: true });
  const [, owner, visitor] = s.mails;
  assert.equal(owner.to, 'mayankkatrodia@gmail.com'); assert.equal(owner.replyTo, 'asha@example.com');
  assert.ok(!/[\r\n]/.test(owner.subject));
  assert.match(owner.body, /India time/); assert.ok(!owner.htmlBody.includes('<b>'));
  assert.equal(visitor.to, 'asha@example.com');
  assert.match(visitor.body, /7:30 AM \(New York time\)/); assert.ok(!visitor.body.includes('India'));
  assert.equal(s.call(send(id, code)).error, 'expired');
  assert.equal(s.mails.length, 3);
});
test('wrong codes stop working after five tries', () => {
  const s = load(), { id } = s.ask(), code = s.codeSent(), bad = code === '000000' ? '111111' : '000000';
  for (let i = 0; i < 4; i++) assert.equal(s.call(send(id, bad)).error, 'wrong');
  assert.equal(s.call(send(id, bad)).error, 'expired');
  assert.equal(s.call(send(id, code)).error, 'expired');
  assert.equal(s.mails.length, 1);
});
test('a code expires after ten minutes', () => {
  const s = load(), { id } = s.ask(), code = s.codeSent();
  s.clock.now += 601e3;
  assert.equal(s.call(send(id, code)).error, 'expired');
});
test('no email leaves without the captcha, a plain address, or room in the daily limit', () => {
  const bot = load({ human: false }); assert.equal(bot.ask().error, 'captcha'); assert.equal(bot.mails.length, 0);
  const s = load();
  for (const email of ['a@b.c,d@e.f', 'a b@c.d', 'x', '', '<a@b.c>', 'a@b.c\nBcc: d@e.f']) assert.equal(s.ask(email).error, 'email', email);
  assert.equal(s.mails.length, 0);
  assert.equal(load({ quota: 10 }).ask().error, 'failed');
});
test('one address gets three codes an hour', () => {
  const s = load(); for (let i = 0; i < 3; i++) assert.ok(s.ask().id);
  assert.equal(s.ask('ASHA@example.com').error, 'limit'); assert.ok(s.ask('other@example.com').id);
});
test('bad input is refused and a failed send keeps the code usable', () => {
  const s = load(), { id } = s.ask(), code = s.codeSent();
  for (const bad of ['not json', {}, send(id, code, { rows: 'x' }), send(id, code, { rows: [] }), send(id, code, { rows: [['a', 5]] }), send(id, code, { rows: Array(21).fill(['a', 'b']) })]) assert.equal(s.call(bad).error, 'failed');
  assert.equal(s.call(send(undefined, code)).error, 'expired');
  assert.deepEqual(s.call(send(id, code)), { ok: true });
  const down = load({ failFor: 'mayankkatrodia@gmail.com' }), first = down.ask(), c = down.codeSent();
  assert.equal(down.call(send(first.id, c)).error, 'failed'); assert.equal(down.call(send(first.id, c)).error, 'failed');
  assert.equal(down.mails.length, 1);
});
