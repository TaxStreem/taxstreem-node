# TaxStreem Node SDK — Integration Report

**Package:** `@taxstreem/taxstreem-sdk`
**Repo:** `taxstreem-node`
**Branch:** `feat/numen-prism-flux-corrections` (pushed pending repo access approval)
**Status as of this report:** Flux (VAT/WHT), Numen, and Prism modules corrected/implemented against TaxStreem's real API. Build verified, 17 tests passing, typecheck clean. Not yet merged.

This document is written for a developer who needs to **use** this SDK in another project, or pick up where this work left off. It covers what's confirmed and safe to rely on, what's explicitly unconfirmed and should not be trusted blindly, and what you need to do before shipping anything that uses this package to production.

---

## 1. Installation & basic setup

```bash
npm install @taxstreem/taxstreem-sdk
```

```typescript
import { TaxStreem } from '@taxstreem/taxstreem-sdk';

const client = new TaxStreem({
  apiKey: process.env.TAXSTREEM_API_KEY!,
  sharedSecret: process.env.TAXSTREEM_SHARED_SECRET!,
  debug: false,        // optional — logs every request/response when true
  signRequests: false,  // optional — see §5, leave false unless your account requires signing AND the signing format has been confirmed
});
```

`client` exposes four resources: `client.flux`, `client.numen`, `client.prism`, and `client.encryption`.

**Base URL is hardcoded** to `https://api.taxstreem.com/v1` — there is currently **no sandbox/staging switch**. Anything you test against this SDK right now hits production. This is a known gap (see §7).

---

## 2. Module: Flux — VAT & WHT filing

### VAT (fully confirmed, safe to use)

```typescript
const result = await client.flux.fileVatSingle({
  encryptedPayload: '...', // see §6 for how this is generated
  filingId: 'filing_1',
  month: 1,
  year: 2026,
  vatAmount: 15000,
  taxId: 'TIN123',
  interestAmount: 0,
  penaltyAmount: 0,
  scheduleUrl: 'https://...',
});

// result.status, result.message, result.data.id, .batchId, .recordCount,
// .creditsUsed, .creditsRemaining, .created_at
```

`fileVatBatch({ batchId, payload: [...] })` follows the same request/response shape, with `batchId` populated in the response instead of `null`.

**Confidence:** high — confirmed independently from both the developer portal and the Postman export.

### WHT (request confirmed, response shape unknown)

```typescript
const result = await client.flux.fileWhtSingle({
  encryptedPayload: '...',
  filingId: 'filing_wht_1',
  month: 1,
  year: 2026,
  beneficiary: 'Vendor Name',
  taxId: 'TIN123',
  amount: 8000,
  withholdingTaxRate: 5,
  natureOfTransaction: 'Professional services',
  narration: 'Q1 consulting fees',
});
```

**`result` is typed `unknown`.** Every example response available for this endpoint was contaminated with copy-pasted VAT/CIT response bodies — there is no trustworthy example of what a real WHT response looks like. **Do not assume it matches the VAT response shape.** If you need to read fields off the response, get a confirmed example from Chris or Ayo first and narrow the type accordingly.

### CIT — not implemented, do not build against it

There is no `fileCitSingle`/`fileCitBatch` method, and none should be added until a clean, correctly-labeled example exists. Every "CIT" example found across every source (Postman collection, portal docs) was actually a mislabeled WHT payload. If you need CIT filing, this SDK cannot help yet — escalate to Chris/Ayo for a real spec.

### PIT — not started at all

Not implemented. This is flagged in the original handover as the module most relevant to TaxStreem's own product (personal income tax), but no contract was ever pulled from the developer portal. If your integration needs PIT filing, this SDK does not cover it yet.

---

## 3. Module: Numen — transaction tax classification

Both endpoints are **asynchronous** — they return a 202 job envelope, not an immediate classification result, despite the portal's overview page claiming a synchronous <200ms response. Plan your integration around polling, not a direct return value.

```typescript
const job = await client.numen.classifySingle({
  businessId: 'biz_1',
  transactionId: 'txn_1',
  transactionType: 'expense',
  businessTaxID: 'TIN123',   // see naming-conflict note below
  vendorName: null,
  description: 'Office supplies',
  amount: 5000,
  currency: 'NGN',
  date: '2026-01-01',
  state: 'Lagos',
  country: 'NG',
});

// job.data.jobId, job.data.status, job.data.statusUrl, etc.

const status = await client.numen.getJobStatus(job.data.jobId);
// status is typed `unknown` — no confirmed response shape exists for this endpoint
```

Batch classification uses a nested format:

```typescript
await client.numen.classifyBatch({
  taskId: 'task_1',
  businesses: [
    {
      businessId: 'biz_1',
      businessTaxID: 'TIN123',
      state: 'Lagos',
      country: 'NG',
      transactions: [
        { transactionId: 'txn_1', transactionType: 'expense', vendorName: null, description: '...', amount: 5000, currency: 'NGN', date: '2026-01-01' },
      ],
    },
  ],
});
```

**Known open issues:**
- **Naming conflict, unresolved:** the field is `businessTaxID` in the actual saved request body (what this SDK uses), but the same concept appears as `tin` in a different example attached to the same endpoint. If requests using `businessTaxID` start failing validation, this is the first thing to check with Chris/Ayo.
- A **flat batch format** (`transactions[]` at the top level instead of nested under `businesses[]`) is mentioned in the portal docs but has zero worked examples. It's typed in the codebase but marked `UNCONFIRMED` — don't rely on it existing until someone confirms with a real example.
- `getJobStatus` response shape is completely unconfirmed (`unknown`) — no example exists anywhere.

---

## 4. Module: Prism — invoice analysis

Same async pattern as Numen for the two analysis endpoints; `vendorUpload` is the one genuinely synchronous endpoint in the whole SDK.

```typescript
const job = await client.prism.analyzeSingle({
  businessId: 'biz_1',
  businessName: 'Acme Ltd',
  businessTaxID: 'TIN123',
  invoiceNumber: 'INV-001',
  vendorName: 'Vendor Co',
  vendorTaxId: 'TIN456',      // note: different field name than the batch version, see below
  invoiceDate: '2026-01-01',
  currency: 'NGN',
  invoiceUrl: 'https://...',
});
```

All 9 fields on `analyzeSingle`'s payload are **required** — every confirmed example has all of them present.

Batch, nested `clients[]` format (confirmed):

```typescript
await client.prism.analyzeBatch({
  tenantId: 'tenant_1',
  clients: [
    {
      clientId: 'client_1',
      clientName: 'Acme Ltd',
      clientTin: 'TIN123',
      state: 'Lagos',
      country: 'NG',
      invoices: [
        { invoiceNumber: 'INV-001', vendorName: 'Vendor Co', vendorTin: 'TIN456', invoiceDate: '2026-01-01', currency: 'NGN', invoiceUrl: 'https://...' },
      ],
    },
  ],
});
```

**Naming conflict, unresolved:** the single-invoice payload uses `vendorTaxId`; the batch invoice item uses `vendorTin`. These may be the same field with two names, or genuinely different fields — not normalized in this SDK, flagged for Chris/Ayo.

A flat `invoices[]` top-level batch format is also mentioned in the docs with no worked example — same `UNCONFIRMED` treatment as Numen's flat format.

### Vendor upload (OCR) — synchronous, highest-confidence endpoint in the SDK

```typescript
import { readFile } from 'fs/promises';

const fileBuffer = await readFile('./invoice.pdf');

const result = await client.prism.vendorUpload(fileBuffer, {
  documentType: 'invoice', // 'invoice' | 'receipt' | 'purchase_order'
  vendorId: 'vendor_1',    // optional
  currency: 'NGN',         // optional
  filename: 'invoice.pdf', // optional, defaults to 'document'
});

// result.documentId, .vendorName, .vendorTaxId, .invoiceNumber,
// .invoiceDate, .totalAmount, .currency, .lineItems[], .confidence
```

Takes a `Buffer`, not a file path — works the same whether the file came from disk, an upload stream, or memory. Max file size 10MB, formats PDF/PNG/JPG. This response is a direct `200 OK` with the extracted data — no polling needed, unlike everything else in Numen/Prism.

---

## 5. HMAC request signing — off by default, do not enable yet

```typescript
const client = new TaxStreem({
  apiKey: '...',
  sharedSecret: '...',
  signRequests: true, // do not set this to true yet — see below
});
```

The SDK can generate `x-signature`/`x-timestamp` headers (HMAC-SHA256 using your shared secret) for accounts that have payload signature verification enabled. **This is currently gated behind `signRequests: false` by default, and should stay that way.** The current implementation guesses `timestamp + "." + rawRequestBody"` as the canonical signed string — this was sent to Ayo directly for confirmation and, as of this report, has not been answered. Do not treat this as "pending, imminent confirmation" — treat it as an open, unconfirmed item that stays off until someone follows up and gets a real answer.

If you turn `signRequests: true` on before that's confirmed, and your TaxStreem account has signature verification enabled, requests may fail signature checks silently with a wrong-but-plausible-looking error.

---

## 6. Encryption

`client.encryption.encryptTaxProMaxCredential({ email, password })` produces the `encryptedPayload` string required by Flux's VAT/WHT filing endpoints.

- AES-256-GCM, key = SHA-256(sharedSecret), 12-byte random IV, AAD = sharedSecret as UTF-8.
- Output: `base64(IV + ciphertext + authTag)`.
- This logic is **fully confirmed and tested** (round-trip encrypt/decrypt test passing, plus a wrong-secret-fails test).
- **One caveat:** the `TaxProMaxCredential { email, password }` shape itself is sourced only from the original (unreliable) npm README — not independently confirmed elsewhere. If TaxStreem's actual credential shape differs, this will need updating.

---

## 7. What's still missing before this is production-ready

In priority order:

1. **PIT filing** — not started. Most relevant module to TaxStreem's own product; needs a spec pulled from the developer portal.
2. **CIT filing** — fully blocked. No clean example exists anywhere; do not attempt to build against a guess.
3. **Three unresolved naming conflicts** (Numen `businessTaxID`/`tin`, Prism `vendorTaxId`/`vendorTin`, `TaxProMaxCredential` shape) — need Chris/Ayo to confirm.
4. **HMAC signing format** — awaiting Ayo's confirmation; currently a guess, gated off by default.
5. **WHT response shape**, and **both services' job-status GET response shapes** (Numen + Prism) — all currently `unknown`, no confirmed examples exist.
6. **No sandbox/environment switch** — `baseUrl` is hardcoded to production. Anyone integration-testing against this SDK right now is hitting the live API.
7. **`dist/` is tracked in git despite being gitignored** — a pre-existing repo issue (files were committed before the `.gitignore` rule existed). Not fixed as part of this work; needs a separate, deliberate cleanup (`git rm -r --cached dist`) coordinated with the team, since it affects everyone pulling the repo.

~~8. Two exposed API keys were found hardcoded in the team's exported Postman collection during the original handover.~~ **Resolved:** Ayo confirmed these are sandbox keys, not live/real credentials — no rotation needed, no action required here.

---

## 8. Test coverage

17 tests passing across 4 files, `npx tsc --noEmit` clean:

| File | What it covers |
|---|---|
| `encryption.service.test.ts` | Round-trip encrypt/decrypt correctness, IV randomization, wrong-secret failure |
| `numen.test.ts` | `classifySingle`, `classifyBatch`, `getJobStatus`, error propagation |
| `prism.test.ts` | `analyzeSingle`, `analyzeBatch`, `getJobStatus`, `vendorUpload` FormData construction, error propagation |
| `flux.test.ts` | `fileVatSingle`, `fileVatBatch`, `fileWhtSingle`, `fileWhtBatch`, error propagation |

All four resource-level test files mock `runtime.request()` directly — they confirm each method builds the correct HTTP verb, path, and payload, not the actual network/retry behavior.

**Not yet tested:** `TaxStreemRuntime` itself — the retry/backoff logic, `NON_RETRYABLE_STATUSES` handling, `Retry-After` header parsing. This is the highest-value remaining test to write, since a bug there silently affects every module. Testing it requires mocking `fetch` directly rather than `runtime.request`.

Run tests: `npm run test`
Typecheck: `npx tsc --noEmit`
Build: `npm run build`

---

## 9. Quick-start checklist for a developer integrating this SDK today

- [ ] Use Flux VAT — safe, fully confirmed.
- [ ] Use Flux WHT — safe to send requests, but treat the response as `unknown` until a real shape is confirmed.
- [ ] Do not use Flux CIT or PIT — not implemented.
- [ ] Use Numen/Prism single and batch (nested formats only) — expect async 202 responses, plan for polling, treat job-status responses as `unknown`.
- [ ] Do not rely on Numen/Prism flat batch formats (`transactions[]`/`invoices[]` at top level) — unconfirmed, may not exist.
- [ ] Use Prism `vendorUpload` freely — highest-confidence, fully synchronous endpoint in the SDK.
- [ ] Leave `signRequests: false` until told otherwise.
- [ ] Do not test against this SDK expecting a sandbox — there isn't one yet; every call hits production.
- [x] The two previously-exposed API keys were confirmed by Ayo to be sandbox keys, not live — no rotation needed.