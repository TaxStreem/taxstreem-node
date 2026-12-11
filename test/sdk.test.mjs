import test from 'node:test';
import assert from 'node:assert/strict';
import { createDecipheriv, createHash, createHmac } from 'node:crypto';
import { TaxStreem, TaxStreemError, OPERATIONS, verifyWebhook } from '../dist/index.mjs';

/** A fetch that records each call and answers from a list. */
function fakeFetch(answers) {
  const calls = [];
  const f = async (url, init) => {
    calls.push({ url: new URL(url), init });
    const a = answers.length > 1 ? answers.shift() : answers[0];
    if (a instanceof Error) throw a;
    return new Response(typeof a.body === 'string' ? a.body : JSON.stringify(a.body), { status: a.status ?? 200 });
  };
  f.calls = calls;
  return f;
}
const client = (fetch, extra = {}) => new TaxStreem('txsm_test_key', 'shared-secret-for-tests', { fetch, maxRetries: 2, ...extra });

test('a GET with a path value goes to the right address with the key', async () => {
  const fetch = fakeFetch([{ body: { status: 'success', data: { companyName: 'Sandbox Company Limited' } } }]);
  const r = await client(fetch).flux.validateRc('RC 38931');
  assert.equal(r.data.companyName, 'Sandbox Company Limited');
  assert.equal(fetch.calls[0].url.href, 'https://api.taxstreem.com/v1/flux/validate/rc/RC%2038931');
  assert.equal(fetch.calls[0].init.method, 'GET');
  assert.equal(fetch.calls[0].init.headers['x-api-key'], 'txsm_test_key');
  assert.equal(fetch.calls[0].init.body, undefined);
});

test('a body is sent as JSON, and a query goes on the address', async () => {
  const fetch = fakeFetch([{ body: { status: 'success' } }]);
  const t = client(fetch);
  await t.numen.citCompute({ company: { name: 'Acme', taxId: '2522507763846' }, taxYear: 2026, transactionCount: 10, figures: { revenueNgn: 1 } });
  assert.equal(fetch.calls[0].init.method, 'POST');
  assert.equal(fetch.calls[0].url.pathname, '/v1/numen/cit/compute');
  assert.equal(JSON.parse(fetch.calls[0].init.body).taxYear, 2026);
  assert.equal(fetch.calls[0].init.headers['content-type'], 'application/json');
  await t.countev.listMerchants({ limit: 5, cursor: undefined });
  assert.equal(fetch.calls[1].url.search, '?limit=5');
});

test('an idempotency key is sent where the endpoint takes one: yours, or a new one', async () => {
  const fetch = fakeFetch([{ body: { status: 'success' } }]);
  const t = client(fetch);
  await t.countev.createMerchant({ name: 'Acme Stores' }, { idempotencyKey: 'merchant-acme-1' });
  assert.equal(fetch.calls[0].init.headers['idempotency-key'], 'merchant-acme-1');
  await t.countev.createMerchant({ name: 'Acme Stores' });
  assert.match(fetch.calls[1].init.headers['idempotency-key'], /^[0-9a-f-]{36}$/);
  await t.flux.validateRc('1');
  assert.equal(fetch.calls[2].init.headers['idempotency-key'], undefined);
});

test('an error answer becomes a TaxStreemError with its status, code and field errors', async () => {
  const fetch = fakeFetch([{ status: 400, body: { status: 'error', message: 'Invalid request', errors: [{ field: 'taxYear', message: 'Required' }] } }]);
  await assert.rejects(client(fetch).numen.citCompute({}), (e) => {
    assert.ok(e instanceof TaxStreemError);
    assert.equal(e.status, 400);
    assert.equal(e.message, 'Invalid request');
    assert.deepEqual(e.errors, [{ field: 'taxYear', message: 'Required' }]);
    return true;
  });
  assert.equal(fetch.calls.length, 1);
});

test('reads and keyed calls are retried on 503; a call that could do work twice is not', async () => {
  const flaky = () => fakeFetch([{ status: 503, body: { message: 'busy' } }, { body: { status: 'success' } }]);
  let fetch = flaky();
  assert.equal((await client(fetch, { maxRetries: 1 }).flux.validateRc('1')).status, 'success');
  assert.equal(fetch.calls.length, 2);
  fetch = flaky();
  await client(fetch, { maxRetries: 1 }).countev.createMerchant({ name: 'A' });
  assert.equal(fetch.calls.length, 2);
  assert.equal(fetch.calls[0].init.headers['idempotency-key'], fetch.calls[1].init.headers['idempotency-key']);
  fetch = flaky();
  await assert.rejects(client(fetch, { maxRetries: 1 }).numen.citCompute({}), (e) => e.status === 503);
  assert.equal(fetch.calls.length, 1);
});

test('a spent daily cap is not retried', async () => {
  const fetch = fakeFetch([{ status: 429, body: { status: 'error', code: 'DAILY_CAP_EXCEEDED', message: 'Daily consumption cap reached for this API key.' } }]);
  await assert.rejects(client(fetch).flux.validateRc('1'), (e) => e.code === 'DAILY_CAP_EXCEEDED' && e.status === 429);
  assert.equal(fetch.calls.length, 1);
});

test('a network failure on a read is retried, then reported with status 0', async () => {
  const fetch = fakeFetch([new TypeError('fetch failed')]);
  await assert.rejects(client(fetch, { maxRetries: 1 }).flux.validateRc('1'), (e) => e instanceof TaxStreemError && e.status === 0 && /Could not reach/.test(e.message));
  assert.equal(fetch.calls.length, 2);
});

test('sealLogin makes what the API opens: AES-256-GCM with the shared secret', () => {
  const t = client(fakeFetch([{ body: {} }]));
  const sealed = Buffer.from(t.sealLogin({ email: 'finance@acme.example', password: 'pw' }), 'base64');
  const key = createHash('sha256').update('shared-secret-for-tests').digest();
  const d = createDecipheriv('aes-256-gcm', key, sealed.subarray(0, 12));
  d.setAAD(Buffer.from('shared-secret-for-tests'));
  d.setAuthTag(sealed.subarray(sealed.length - 16));
  const plain = Buffer.concat([d.update(sealed.subarray(12, sealed.length - 16)), d.final()]).toString('utf8');
  assert.deepEqual(JSON.parse(plain), { email: 'finance@acme.example', password: 'pw' });
  assert.equal(typeof t.encryption.encryptTaxProMaxCredential({ a: 1 }), 'string');
});

test('verifyWebhook accepts TaxStreem\'s signature and nothing else', () => {
  const body = '{"eventType":"developer.filing.completion","eventPayload":{},"timestamp":"2026-12-11T00:00:00Z"}';
  const sig = createHmac('sha512', 'whsec').update(body).digest('hex');
  assert.equal(TaxStreem.verifyWebhook(body, sig, 'whsec'), true);
  assert.equal(verifyWebhook(Buffer.from(body), sig, 'whsec'), true);
  assert.equal(verifyWebhook(body + ' ', sig, 'whsec'), false);
  assert.equal(verifyWebhook(body, sig, 'other'), false);
  assert.equal(verifyWebhook(body, 'zz', 'whsec'), false);
  assert.equal(verifyWebhook(body, undefined, 'whsec'), false);
});

test('every endpoint in the description has a method on its product', () => {
  const t = client(fakeFetch([{ body: {} }]));
  assert.ok(OPERATIONS.length >= 100);
  for (const op of OPERATIONS) assert.equal(typeof t[op.product][op.method], 'function', `${op.product}.${op.method}`);
});

test('the version 1 Flux names still work', async () => {
  const fetch = fakeFetch([{ status: 202, body: { status: 'success' } }]);
  await client(fetch).flux.fileVatSingle({ filingId: 'f1' });
  assert.equal(fetch.calls[0].url.pathname, '/v1/flux/vat-filing/single');
});
