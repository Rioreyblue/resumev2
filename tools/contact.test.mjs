import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const origin = 'https://rioreyblue.github.io';
const env = {
  ALLOWED_ORIGIN: origin,
  TURNSTILE_SECRET_KEY: 'verification-fixture',
  RESEND_API_KEY: 'delivery-fixture',
  TO_EMAIL: 'owner@example.org',
  FROM_EMAIL: 'portfolio@example.org'
};
const form = {
  name: 'Visitor', email: 'reply@example.com', service: 'mobile-iot',
  message: 'First line\nSecond line', turnstileToken: 'test-token'
};
const verified = { success: true, hostname: 'rioreyblue.github.io', action: 'contact' };

function submit(data = form, site = origin, config = env) {
  const request = new Request('https://worker.test/', {
    method: 'POST',
    headers: { Origin: site, 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return worker.fetch(request, config);
}

test('CORS only accepts the portfolio origin, including preflight', async () => {
  const options = new Request('https://worker.test/', { method: 'OPTIONS', headers: { Origin: origin } });
  const preflight = await worker.fetch(options, env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);
  for (const site of ['', 'https://example.org', origin + '.example.org']) {
    const result = await submit(form, site);
    assert.equal(result.status, 403);
    assert.equal(result.headers.get('Access-Control-Allow-Origin'), null);
  }
});

test('malformed input and missing secrets never call external services', async t => {
  const network = t.mock.method(globalThis, 'fetch', () => { throw Error(); });
  for (const invalid of [
    { email: 'first@example.com,extra' }, { name: 'A\r\nBcc: x' }, { message: ' ' },
    { service: 'invalid' }, { message: 'a'.repeat(4001) }, { extra: 'a'.repeat(33000) },
    { turnstileToken: '' }, { name: [] }
  ]) assert.equal((await submit({ ...form, ...invalid })).status, 400);
  assert.equal((await submit(null)).status, 400);
  assert.equal((await submit(form, origin, { ...env, RESEND_API_KEY: '' })).status, 503);
  assert.equal(network.mock.callCount(), 0);
});

test('a valid challenge must match both the origin hostname and contact action', async t => {
  for (const mismatch of [{ success: false }, { hostname: 'localhost' }, { action: 'other' }]) {
    const network = t.mock.method(globalThis, 'fetch', async () => Response.json({ ...verified, ...mismatch }));
    assert.equal((await submit()).status, 403);
    assert.equal(network.mock.callCount(), 1);
    network.mock.restore();
  }
});

test('only the owner receives mail and the visitor is the reply address', async t => {
  const network = t.mock.method(globalThis, 'fetch', async url =>
    Response.json(url.includes('siteverify') ? verified : { id: 'accepted' }));
  const response = await submit({ ...form, to: 'untrusted@example.org' });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  const [check, send] = network.mock.calls.map(call => call.arguments);
  assert.equal(check[0], 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.equal(check[1].body.get('response'), form.turnstileToken);
  assert.equal(send[0], 'https://api.resend.com/emails');
  const mail = JSON.parse(send[1].body);
  assert.deepEqual(mail.to, [env.TO_EMAIL]);
  assert.equal(mail.reply_to, form.email);
  assert.ok(mail.text.includes(form.message));
  assert.ok(mail.subject.includes('Mobile & IoT'));
});

test('provider failures never report success or expose internal errors', async t => {
  t.mock.method(console, 'error', () => {});
  for (const failure of [() => Response.json({}, { status: 403 }), () => Response.json({}), () => { throw Error('private'); }]) {
    const network = t.mock.method(globalThis, 'fetch', async url =>
      url.includes('siteverify') ? Response.json(verified) : failure());
    const response = await submit();
    assert.equal(response.status, 502);
    assert.doesNotMatch(await response.text(), /private|fixture/);
    network.mock.restore();
  }
});
