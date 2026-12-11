# TaxStreem for Node.js

The TaxStreem API from JavaScript and TypeScript: file returns with the NRS and LIRS, work out tax, read invoices, clear e-invoices, keep inventory and books for your merchants, and act for businesses that connected your app. Every endpoint in the [API reference](https://developer-portal.taxstreem.com/apis-reference) has a method here.

No dependencies. Node.js 18 or later (it uses the built-in `fetch`).

```bash
npm install @taxstreem/taxstreem-sdk
```

## Start

```javascript
import { TaxStreem } from '@taxstreem/taxstreem-sdk';

const taxstreem = new TaxStreem(process.env.TAXSTREEM_API_KEY, process.env.TAXSTREEM_SHARED_SECRET);

const company = await taxstreem.flux.validateRc('RC38931');
console.log(company.data);
```

Your key and shared secret are in the [developer portal](https://developer-portal.taxstreem.com). A `txsm_test_` key works with test data and costs nothing; a `txsm_live_` key does real work. Both use `https://api.taxstreem.com`, so going live is changing the key.

## How methods are called

Each product is a property (`taxstreem.flux`, `taxstreem.numen`, `taxstreem.countev`...) and each endpoint is a method named after its operation in the API reference. Arguments come in this order:

1. the values in the endpoint's path, in order (`merchantId`, `itemId`...)
2. the request body, or for a GET the query
3. options: `{ idempotencyKey, query, signal }`

```javascript
// POST with a body
const cit = await taxstreem.numen.citCompute({
  company: { name: 'Acme Foods Limited', taxId: '2522507763846' },
  taxYear: 2026,
  transactionCount: 3840,
  figures: { revenueNgn: 420000000, profitBeforeTaxNgn: 68500000 },
});
console.log(cit.data.summary.payableNgn);

// GET with a path value and a query
const stock = await taxstreem.countev.stockLevels('mer_123', { low: true, limit: 50 });

// A path value, a body and your own idempotency key
await taxstreem.countev.createSale('mer_123', { tillId: 'till_1', lines: [/* ... */] }, { idempotencyKey: 'sale-000123' });
```

Every method returns the API's answer as sent, `{ status: 'success', data, ... }`. Request bodies are typed, so your editor shows each field and what it means.

## Filing: sealing a login

Filing requests carry the business's tax portal login, sealed with your shared secret so only TaxStreem can open it:

```javascript
const encryptedPayload = taxstreem.sealLogin({ email: 'finance@acme.example', password: process.env.NRS_PASSWORD });       // NRS
const lirsLogin = taxstreem.sealLogin({ payerId: 'C-0001234', password: process.env.LIRS_PASSWORD });                         // LIRS

await taxstreem.flux.vatSingle({
  filingId: 'vat-2026-11-acme',
  encryptedPayload,
  taxId: '12345678-0001',
  month: 11,
  year: 2026,
  vatAmount: 67500,
  interestAmount: 0,
  penaltyAmount: 0,
  sales: [/* ... */],
});
```

The result arrives at your webhook.

## Webhooks

```javascript
import express from 'express';
import { TaxStreem } from '@taxstreem/taxstreem-sdk';

app.post('/webhooks/taxstreem', express.raw({ type: 'application/json' }), (req, res) => {
  if (!TaxStreem.verifyWebhook(req.body, req.get('X-Webhook-Signature'), process.env.TAXSTREEM_WEBHOOK_SECRET)) {
    return res.sendStatus(401);
  }
  const { eventType, eventPayload } = JSON.parse(req.body.toString('utf8'));
  res.sendStatus(200);
});
```

Check the signature against the raw body, before parsing it.

## Errors and retries

A failed call throws a `TaxStreemError` with `status`, `message`, `code` (for example `DAILY_CAP_EXCEEDED`) and `errors` (one entry per field the API refused).

```javascript
import { TaxStreemError } from '@taxstreem/taxstreem-sdk';

try {
  await taxstreem.numen.citCompute(input);
} catch (e) {
  if (e instanceof TaxStreemError) console.error(e.status, e.message, e.errors);
}
```

Calls that cannot do the work twice (reads, and calls with an idempotency key or a filing id) are retried on network failures, 429, 500, 502, 503 and 504, up to twice by default with a growing, random wait. Where an endpoint takes an `Idempotency-Key`, the SDK sends yours or makes one for the call and keeps it across its retries. A spent daily cap is not retried. Other calls are made once.

Options for the client: `new TaxStreem(key, secret, { maxRetries, timeoutMs, baseUrl, debug, fetch })`. `debug` logs each call's method, path and status, never the key or the body.

## Methods

<!-- methods:start -->

### `taxstreem.flux`

Flux: VAT, WHT and CIT returns with the NRS; PIT, PAYE, WHT and annual returns with LIRS.

| Method | Endpoint | What it does |
| --- | --- | --- |
| `citSingle(body)` | `POST /v1/flux/cit-filing/single` | File a CIT return |
| `companyAnnualReturns(body)` | `POST /v1/flux/company-filing/annual-returns` | File a company's annual returns |
| `companyOperation(body)` | `POST /v1/flux/company-filing/operations` | After a company filing |
| `companyPaye(body)` | `POST /v1/flux/company-filing/paye` | File a company's PAYE |
| `companyWht(body)` | `POST /v1/flux/company-filing/wht` | Raise a company's WHT bills |
| `pitBatch(body)` | `POST /v1/flux/pit-filing/batch` | File many PIT returns |
| `pitOperation(body)` | `POST /v1/flux/pit-filing/operations` | After a PIT filing |
| `pitSingle(body)` | `POST /v1/flux/pit-filing/single` | File a PIT return |
| `taxProfileRead(body)` | `POST /v1/flux/tax-profile` | Read a tax profile |
| `taxProfileGet(filerRef, query)` | `GET /v1/flux/tax-profile/{filerRef}` | Get a tax profile |
| `validateRc(rc)` | `GET /v1/flux/validate/rc/{rc}` | Look up a company by RC number |
| `validateTaxId(taxId)` | `GET /v1/flux/validate/taxid/{taxId}` | Look up a business by Tax ID |
| `vatBatch(body)` | `POST /v1/flux/vat-filing/batch` | File many VAT returns |
| `vatSingle(body)` | `POST /v1/flux/vat-filing/single` | File a VAT return |
| `whtBatch(body)` | `POST /v1/flux/wht-filing/batch` | File many WHT returns |
| `whtSingle(body)` | `POST /v1/flux/wht-filing/single` | File a WHT return |

### `taxstreem.numen`

Numen: the tax treatment of transactions, CIT computations and PIT filing packs.

| Method | Endpoint | What it does |
| --- | --- | --- |
| `citCompute(body)` | `POST /v1/numen/cit/compute` | Work out a company's CIT |
| `citComputeBatch(body)` | `POST /v1/numen/cit/compute/batch` | Work out CIT for several companies |
| `citGet(computationId)` | `GET /v1/numen/cit/compute/{computationId}` | Get a CIT computation |
| `pitPack(body)` | `POST /v1/numen/pit/filing-pack` | Work out a person's PIT |
| `getPitPack(packId, query)` | `GET /v1/numen/pit/filing-pack/{packId}` | Get a PIT filing pack |
| `pitCategories(packId, body)` | `PATCH /v1/numen/pit/filing-pack/{packId}/categories` | Confirm categories in a PIT pack |
| `treatBatch(body)` | `POST /v1/numen/transaction-tax-treatment/batch` | Tax treatment of many transactions |
| `batchStatus(jobId)` | `GET /v1/numen/transaction-tax-treatment/batch/{job_id}/status` | Whether a job is still running |
| `treatSingle(body)` | `POST /v1/numen/transaction-tax-treatment/single` | Tax treatment of a transaction |

### `taxstreem.prism`

Prism: supplier invoices read and checked, with the VAT and WHT on each line.

| Method | Endpoint | What it does |
| --- | --- | --- |
| `analyzeBatch(body)` | `POST /v1/prism/invoice-analyze/batch` | Analyse many invoices |
| `batchStatus(jobId)` | `GET /v1/prism/invoice-analyze/batch/{job_id}/status` | Whether a job is still running |
| `analyzeSingle(body)` | `POST /v1/prism/invoice-analyze/single` | Analyse an invoice |
| `treatmentBatch(body)` | `POST /v1/prism/invoice-treatment/batch` | Analyse many invoices (older name) (older name) |
| `treatmentSingle(body)` | `POST /v1/prism/invoice-treatment/single` | Analyse an invoice (older name) (older name) |
| `treatmentStatus(jobId)` | `GET /v1/prism/invoice-treatment/{job_id}/status` | Whether a job is still running (older name) (older name) |

### `taxstreem.einvoicing`

E-invoicing: invoices validated, signed and cleared with the NRS.

| Method | Endpoint | What it does |
| --- | --- | --- |
| `entities(query)` | `GET /v1/einvoicing/entities` | Search NRS entities |
| `entity(id, query)` | `GET /v1/einvoicing/entities/{id}` | An NRS entity |
| `searchInvoices(query)` | `GET /v1/einvoicing/invoices` | Search a merchant's invoices |
| `signInvoice(body)` | `POST /v1/einvoicing/invoices/sign` | Sign an invoice |
| `validateInvoice(body)` | `POST /v1/einvoicing/invoices/validate` | Validate an invoice with NRS |
| `confirmInvoice(irn, query)` | `GET /v1/einvoicing/invoices/{irn}/confirm` | Confirm an invoice at NRS |
| `downloadInvoice(irn, query)` | `GET /v1/einvoicing/invoices/{irn}/download` | Download a signed invoice |
| `updatePayment(irn, body)` | `PATCH /v1/einvoicing/invoices/{irn}/payment` | Update an invoice's payment status |
| `paymentQr(irn, body)` | `POST /v1/einvoicing/invoices/{irn}/payment-qr` | A QR code to pay an invoice |
| `qr(irn, body)` | `POST /v1/einvoicing/invoices/{irn}/qr` | NRS's QR code for an invoice |
| `confirmTransmission(irn, body)` | `PATCH /v1/einvoicing/invoices/{irn}/transmit` | Confirm receipt of a sent invoice |
| `transmit(irn, body)` | `POST /v1/einvoicing/invoices/{irn}/transmit` | Send a signed invoice to the buyer |
| `makeIrn(body)` | `POST /v1/einvoicing/irn` | Make an IRN |
| `validateIrn(body)` | `POST /v1/einvoicing/irn/validate` | Check an IRN with NRS |
| `listMerchants()` | `GET /v1/einvoicing/merchants` | List your merchants |
| `createMerchant(body)` | `POST /v1/einvoicing/merchants` | Register a merchant |
| `removeMerchant(id)` | `DELETE /v1/einvoicing/merchants/{id}` | Remove a merchant |
| `getMerchant(id)` | `GET /v1/einvoicing/merchants/{id}` | Get a merchant |
| `updateMerchant(id, body)` | `PATCH /v1/einvoicing/merchants/{id}` | Change a merchant |
| `vatPostPayment(body)` | `POST /v1/einvoicing/reports/vat-postpayment` | Report VAT after payment |
| `resources(list)` | `GET /v1/einvoicing/resources/{list}` | An NRS code list |
| `lookupTin(tin, query)` | `GET /v1/einvoicing/transmit/lookup/tin/{tin}` | Look up sent invoices by TIN |
| `lookupIrn(irn, query)` | `GET /v1/einvoicing/transmit/lookup/{irn}` | Look up a sent invoice by IRN |

### `taxstreem.pit`

Hosted PIT: sessions on the page where a person files their personal income tax.

| Method | Endpoint | What it does |
| --- | --- | --- |
| `listSessions(query)` | `GET /v1/pit/sessions` | List your PIT sessions |
| `createSession(body)` | `POST /v1/pit/sessions` | Open a hosted PIT session |
| `getSession(id)` | `GET /v1/pit/sessions/{id}` | Get a PIT session |
| `cancelSession(id)` | `POST /v1/pit/sessions/{id}/cancel` | Cancel a PIT session |
| `sessionLink(id, body)` | `POST /v1/pit/sessions/{id}/link` | Send a fresh link |

### `taxstreem.countev`

Countev: items, stock and sales for each merchant.

| Method | Endpoint | What it does |
| --- | --- | --- |
| `listMerchants(query)` | `GET /v1/countev/merchants` | List your merchants |
| `createMerchant(body)` | `POST /v1/countev/merchants` | Create a merchant |
| `getMerchant(id)` | `GET /v1/countev/merchants/{id}` | Get a merchant |
| `updateMerchant(id, body)` | `PATCH /v1/countev/merchants/{id}` | Update a merchant |
| `listItems(id, query)` | `GET /v1/countev/merchants/{id}/items` | List items |
| `createItem(id, body)` | `POST /v1/countev/merchants/{id}/items` | Create an item |
| `getItem(id, itemId)` | `GET /v1/countev/merchants/{id}/items/{itemId}` | Get an item |
| `updateItem(id, itemId, body)` | `PATCH /v1/countev/merchants/{id}/items/{itemId}` | Update an item |
| `openingStock(id, itemId, body)` | `POST /v1/countev/merchants/{id}/items/{itemId}/opening-stock` | Record stock on hand |
| `listLocations(id)` | `GET /v1/countev/merchants/{id}/locations` | List locations |
| `createLocation(id, body)` | `POST /v1/countev/merchants/{id}/locations` | Add a location |
| `updateLocation(id, locationId, body)` | `PATCH /v1/countev/merchants/{id}/locations/{locationId}` | Update a location |
| `report(id, report, query)` | `GET /v1/countev/merchants/{id}/reports/{report}` | An inventory report |
| `listSales(id, query)` | `GET /v1/countev/merchants/{id}/sales` | List sales and returns |
| `createSale(id, body)` | `POST /v1/countev/merchants/{id}/sales` | Record a sale |
| `getSale(id, saleId)` | `GET /v1/countev/merchants/{id}/sales/{saleId}` | Get a sale |
| `returnSale(id, saleId, body)` | `POST /v1/countev/merchants/{id}/sales/{saleId}/returns` | Take a return |
| `voidSale(id, saleId, body)` | `POST /v1/countev/merchants/{id}/sales/{saleId}/void` | Void a sale |
| `stockLevels(id, query)` | `GET /v1/countev/merchants/{id}/stock` | Stock on hand |
| `adjustStock(id, body)` | `POST /v1/countev/merchants/{id}/stock/adjustments` | Adjust stock to a count |
| `stockMovements(id, query)` | `GET /v1/countev/merchants/{id}/stock/movements` | Stock movements |
| `receiveStock(id, body)` | `POST /v1/countev/merchants/{id}/stock/receipts` | Receive stock |
| `transferStock(id, body)` | `POST /v1/countev/merchants/{id}/stock/transfers` | Move stock between locations |
| `getTransfer(id, transferId)` | `GET /v1/countev/merchants/{id}/stock/transfers/{transferId}` | Get a transfer |
| `receiveTransfer(id, transferId)` | `POST /v1/countev/merchants/{id}/stock/transfers/{transferId}/receive` | Receive a transfer |
| `listTills(id)` | `GET /v1/countev/merchants/{id}/tills` | List tills |
| `createTill(id, body)` | `POST /v1/countev/merchants/{id}/tills` | Add a till |
| `removeTill(id, tillId)` | `DELETE /v1/countev/merchants/{id}/tills/{tillId}` | Remove a till |
| `updateTill(id, tillId, body)` | `PATCH /v1/countev/merchants/{id}/tills/{tillId}` | Rename or move a till |

### `taxstreem.atlas`

Atlas: double-entry books, reports and financial statements for each merchant.

| Method | Endpoint | What it does |
| --- | --- | --- |
| `listMerchants(query)` | `GET /v1/atlas/merchants` | List your merchants |
| `createMerchant(body)` | `POST /v1/atlas/merchants` | Create a merchant |
| `getMerchant(id)` | `GET /v1/atlas/merchants/{id}` | Get a merchant |
| `updateMerchant(id, body)` | `PATCH /v1/atlas/merchants/{id}` | Update a merchant |
| `accounts(id)` | `GET /v1/atlas/merchants/{id}/accounts` | Chart of accounts |
| `createAccount(id, body)` | `POST /v1/atlas/merchants/{id}/accounts` | Add an account |
| `financialStatements(id, body)` | `POST /v1/atlas/merchants/{id}/reports/financial-statements` | Financial statements |
| `managementReport(id, body)` | `POST /v1/atlas/merchants/{id}/reports/management` | Management accounts |
| `report(id, report, query)` | `GET /v1/atlas/merchants/{id}/reports/{report}` | A ledger report |
| `postTransaction(id, body)` | `POST /v1/atlas/merchants/{id}/transactions` | Post a transaction |
| `getTransaction(id, ref)` | `GET /v1/atlas/merchants/{id}/transactions/{ref}` | Get a transaction |
| `reverseTransaction(id, ref, body)` | `POST /v1/atlas/merchants/{id}/transactions/{ref}/reverse` | Reverse a transaction |

### `taxstreem.connect`

Connect with TaxStreem: act for businesses that connected your app.

| Method | Endpoint | What it does |
| --- | --- | --- |
| `listConnections(query)` | `GET /v1/connect/connections` | List your connections |
| `disconnect(id)` | `DELETE /v1/connect/connections/{id}` | Disconnect |
| `getConnection(id)` | `GET /v1/connect/connections/{id}` | Get a connection |
| `listBills(id, query)` | `GET /v1/connect/connections/{id}/bills` | List bills |
| `createBill(id, body)` | `POST /v1/connect/connections/{id}/bills` | Enter a bill |
| `getBill(id, billId)` | `GET /v1/connect/connections/{id}/bills/{billId}` | Get a bill |
| `payBill(id, billId, body)` | `POST /v1/connect/connections/{id}/bills/{billId}/payments` | Pay a bill |
| `business(id)` | `GET /v1/connect/connections/{id}/business` | The business |
| `financialStatements(id, body)` | `POST /v1/connect/connections/{id}/financial-statements` | Financial statements |
| `listInvoices(id, query)` | `GET /v1/connect/connections/{id}/invoices` | List invoices |
| `createInvoice(id, body)` | `POST /v1/connect/connections/{id}/invoices` | Raise an invoice |
| `getInvoice(id, invoiceId)` | `GET /v1/connect/connections/{id}/invoices/{invoiceId}` | Get an invoice |
| `createPayout(id, body)` | `POST /v1/connect/connections/{id}/payouts` | Send a payout |
| `getPayout(id, payoutId)` | `GET /v1/connect/connections/{id}/payouts/{payoutId}` | Get a payout |
| `report(id, report, query)` | `GET /v1/connect/connections/{id}/reports/{report}` | A ledger report |
| `requestReturn(id, body)` | `POST /v1/connect/connections/{id}/returns` | Ask to file a VAT or WHT return |
| `getReturn(id, returnId)` | `GET /v1/connect/connections/{id}/returns/{returnId}` | Where a return stands |
| `token(body)` | `POST /v1/connect/token` | Exchange the code for a connection |

<!-- methods:end -->

## Version 1 code

The version 1 names still work: `flux.fileVatSingle`, `flux.fileVatBatch`, `flux.fileWhtSingle`, `flux.fileWhtBatch` and `encryption.encryptTaxProMaxCredential`. New code should use `flux.vatSingle` (and friends) and `sealLogin`.

## Keeping up with the API

`src/generated.ts` and the method list above are written by `npm run generate` from the API's OpenAPI description at `https://api.taxstreem.com/v1/openapi.json`. Run it, then `npm test`, when the API changes.
