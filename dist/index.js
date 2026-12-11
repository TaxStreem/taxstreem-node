"use strict";Object.defineProperty(exports, "__esModule", {value: true}); function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } }// src/runtime.ts
var _crypto = require('crypto');
var TaxStreemError = class extends Error {
  /** HTTP status, or 0 when no answer came back. */
  
  /** A machine-readable code when the API gives one, e.g. DAILY_CAP_EXCEEDED. */
  
  /** Field-level problems: [{ field, message }]. */
  
  /** The whole answer, as sent. */
  
  constructor(message, status, body) {
    super(message);
    this.name = "TaxStreemError";
    this.status = status;
    this.code = body && typeof body === "object" && typeof body.code === "string" ? body.code : void 0;
    this.errors = body && typeof body === "object" && Array.isArray(body.errors) ? body.errors : [];
    this.body = body;
  }
};
function trimTrailingSlashes(value) {
  let end = value.length;
  while (end > 0 && value.charCodeAt(end - 1) === 47) end--;
  return value.slice(0, end);
}
var RETRY_STATUSES = /* @__PURE__ */ new Set([429, 500, 502, 503, 504]);
var VERSION = "2.0.0";
var TaxStreemRuntime = class {
  constructor(config) {
    this.config = config;
    if (!config.apiKey) throw new Error("TaxStreem: an API key is needed (txsm_test_\u2026 or txsm_live_\u2026).");
    const base = trimTrailingSlashes(_nullishCoalesce(config.baseUrl, () => ( "https://api.taxstreem.com")));
    this.baseUrl = base.endsWith("/v1") ? base.slice(0, -3) : base;
    this.maxRetries = _nullishCoalesce(config.maxRetries, () => ( 2));
    this.timeoutMs = _nullishCoalesce(config.timeoutMs, () => ( 6e4));
    const f = _nullishCoalesce(config.fetch, () => ( globalThis.fetch));
    if (!f) throw new Error("TaxStreem: no fetch available. Use Node.js 18 or later, or pass one as options.fetch.");
    this.fetcher = f;
  }
  
  
  
  
  get debug() {
    return !!this.config.debug;
  }
  /** Calls one endpoint. Used by the generated product classes. */
  async call(c) {
    var _a, _b, _c;
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(_nullishCoalesce(c.query, () => ( {})))) if (v !== void 0 && v !== null) qs.set(k, String(v));
    const url = `${this.baseUrl}${c.path}${qs.toString() ? `?${qs}` : ""}`;
    const headers = {
      accept: "application/json",
      "x-api-key": this.config.apiKey,
      "user-agent": `taxstreem-node/${VERSION}`
    };
    if (c.body !== void 0) headers["content-type"] = "application/json";
    if (c.idempotency !== "none") headers["idempotency-key"] = _nullishCoalesce(c.options.idempotencyKey, () => ( _crypto.randomUUID.call(void 0, )));
    const payload = c.body !== void 0 ? JSON.stringify(c.body) : void 0;
    const attempts = c.retrySafe ? this.maxRetries + 1 : 1;
    let last = null;
    for (let attempt = 0; attempt < attempts; attempt++) {
      if (attempt > 0) await sleep(backoff(attempt));
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      const onAbort = () => controller.abort();
      (_a = c.options.signal) == null ? void 0 : _a.addEventListener("abort", onAbort);
      try {
        const res = await this.fetcher(url, { method: c.method, headers, body: payload, signal: controller.signal });
        const text = await res.text();
        let body = text;
        try {
          body = text ? JSON.parse(text) : null;
        } catch (e2) {
        }
        if (this.debug) console.log(`[TaxStreem] ${c.method} ${c.path} -> ${res.status}`);
        if (res.ok) return body;
        const message = body && typeof body === "object" && body.message || `TaxStreem answered ${res.status}`;
        last = new TaxStreemError(message, res.status, body);
        if (!RETRY_STATUSES.has(res.status) || last.code === "DAILY_CAP_EXCEEDED") throw last;
      } catch (e) {
        if (e instanceof TaxStreemError && (!RETRY_STATUSES.has(e.status) || e.code === "DAILY_CAP_EXCEEDED")) throw e;
        if ((_b = c.options.signal) == null ? void 0 : _b.aborted) throw new TaxStreemError("The call was cancelled.", 0);
        if (!(e instanceof TaxStreemError)) {
          last = new TaxStreemError(controller.signal.aborted ? `No answer within ${this.timeoutMs} ms.` : `Could not reach TaxStreem: ${_nullishCoalesce((e == null ? void 0 : e.message), () => ( e))}`, 0);
          if (this.debug) console.log(`[TaxStreem] ${c.method} ${c.path} -> ${last.message}`);
        }
      } finally {
        clearTimeout(timer);
        (_c = c.options.signal) == null ? void 0 : _c.removeEventListener("abort", onAbort);
      }
    }
    throw _nullishCoalesce(last, () => ( new TaxStreemError("The call failed.", 0)));
  }
  /**
   * The older call style, kept for code written against version 1: `path` is under /v1, e.g. "/flux/vat-filing/single".
   * @deprecated Use the product methods, e.g. taxstreem.flux.vatSingle(body).
   */
  async request(method, path, body) {
    return this.call({ method, path: `/v1${path}`, body, idempotency: "none", retrySafe: method === "GET", options: {} });
  }
};
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
var backoff = (attempt) => Math.random() * Math.min(8e3, 500 * 2 ** (attempt - 1));

// src/generated.ts
var FluxApi = class {
  constructor(runtime) {
    this.runtime = runtime;
  }
  /**
   * File a CIT return. `POST /v1/flux/cit-filing/single`
   *
   * Files a company's annual CIT return with the NRS from a computation you made with POST /v1/numen/cit/compute. Flux is connected to the NRS portal: it fills the NRS CIT workbook from your schedule, files it and reports back. Included in the annual CIT price. The result comes to your webhook as developer.filing.completion or developer.filing.failed with taxType CIT. Sending the same filingId again returns the first answer.
   *
   * Priced as: flux.cit.filing.
   */
  citSingle(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/cit-filing/single`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
  /**
   * File a company's annual returns. `POST /v1/flux/company-filing/annual-returns`
   *
   * Uploads the annual, projection, WHT and schedule returns for a year (due 31 January for the year before). The year is filed only with confirm: true, which makes the declaration and cannot be taken back; send the returns first, then confirm on its own filingId if you want a look in between. The state keeps the returns it refuses with its own error report, which comes back as a link. Charged flux.state.annual_returns when the declaration files the year. Seal the company's state portal login ({ payerId: "C-…", password }) with your shared secret (AES-256-GCM). It is used for this call, held seal…
   *
   * Priced as: flux.state.annual_returns.
   */
  companyAnnualReturns(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/company-filing/annual-returns`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
  /**
   * After a company filing. `POST /v1/flux/company-filing/operations`
   *
   * check: test a company's portal login (needs encryptedPayload). pay_account: the account to pay a bill into, from TechPay or else Remita; TaxStreem never pays. status: whether the bill is paid. receipt: the official LIRS receipt for a bill paid through the account pay_account gave. pay_account, status and receipt need the filingId and the billReference. The answer comes to your webhook. Free.
   */
  companyOperation(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/company-filing/operations`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * File a company's PAYE. `POST /v1/flux/company-filing/paye`
   *
   * Uploads the company's payroll for the month (the state needs it with every PAYE filing), waits for the state to process it, raises the PAYE bill and puts back any director the upload turned into an employer. States: lagos. Progress and the result come to your webhook as developer.state.filing.update, with LIRS's schedule for the bill and the bill itself as links. After it succeeds the company's tax profile is read again, free (developer.tax_profile.updated). Charged flux.state.paye when the bill is raised. Seal the company's state portal login ({ payerId: "C-…", password }) with your shared s…
   *
   * Priced as: flux.state.paye.
   */
  companyPaye(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/company-filing/paye`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Raise a company's WHT bills. `POST /v1/flux/company-filing/wht`
   *
   * One bill per WHT head and period, with its beneficiaries (rows or an https CSV in the state's template) or, for the four heads that take one, an amount. Send rate (from Numen) and every row's tax must match its gross at that rate. Charged flux.state.wht for each bill raised. Results and documents come as developer.state.filing.update. Seal the company's state portal login ({ payerId: "C-…", password }) with your shared secret (AES-256-GCM). It is used for this call, held sealed until the filing finishes for the profile read that follows it, and never stored otherwise.
   *
   * Priced as: flux.state.wht.
   */
  companyWht(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/company-filing/wht`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
  /**
   * File many PIT returns. `POST /v1/flux/pit-filing/batch`
   *
   * Up to 100; each is checked before any is started and filed on its own.
   *
   * Priced as: flux.pit.filing.
   */
  pitBatch(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/pit-filing/batch`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
  /**
   * After a PIT filing. `POST /v1/flux/pit-filing/operations`
   *
   * check: test a portal login. bill: raise the bill for a filed return. pay_account: the account to pay the bill into. status: whether the bill is paid. tcc_check and tcc_apply: the tax clearance certificate. Every operation except check needs the filingId of a filed return. pay_account needs the taxpayer's email and Nigerian mobile number, which the payment gateway asks for: the taxpayer given at filing, or contact { email, phone } here. The answer comes to your webhook. Seal the login with your shared secret (AES-256-GCM, as the integration guide shows). It is used for this call and never stor…
   */
  pitOperation(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/pit-filing/operations`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * File a PIT return. `POST /v1/flux/pit-filing/single`
   *
   * Files one person's PIT return on their state tax portal from a ready PIT filing pack (Numen). States: lagos. Included in numen.pit.filing_pack. Progress comes to your webhook as developer.pit.filing.update. Seal the login with your shared secret (AES-256-GCM, as the integration guide shows). It is used for this call and never stored. The filingId is your idempotency key.
   *
   * Priced as: flux.pit.filing.
   */
  pitSingle(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/pit-filing/single`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Read a tax profile. `POST /v1/flux/tax-profile`
   *
   * Reads a company's or a person's tax profile from the state portal, changing nothing there: registration and tax station, directors and payroll (company), returns filed by year, bills and what is unpaid, periods due with their due dates, what still stops a tax clearance certificate, and copies of the certificates issued. The result comes to your webhook as developer.tax_profile.updated and stays readable with GET. A section the state would not show is named in failedSections and keeps its last value. Charged flux.state.profile when it is read; the read after each company filing is free. Seal t…
   *
   * Priced as: flux.state.profile.
   */
  taxProfileRead(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/tax-profile`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Get a tax profile. `GET /v1/flux/tax-profile/{filerRef}`
   *
   * The taxpayer's tax profile as last read, with its TCC copies as links valid for 24 hours. Free.
   */
  taxProfileGet(filerRef, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/flux/tax-profile/${encodeURIComponent(String(filerRef))}`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Look up a company by RC number. `GET /v1/flux/validate/rc/{rc}`
   *
   * The business as the CAC register has it. Charged flux.validation for each completed lookup, found or not. X-Credits-Used and X-Credits-Remaining headers say what it cost. On the sandbox, RC 1234567 finds a test company and anything else finds nothing.
   *
   * Priced as: flux.validation.
   */
  validateRc(rc, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/flux/validate/rc/${encodeURIComponent(String(rc))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Look up a business by Tax ID. `GET /v1/flux/validate/taxid/{taxId}`
   *
   * The business as the CAC register has it. Charged flux.validation for each completed lookup, found or not. X-Credits-Used and X-Credits-Remaining headers say what it cost. On the sandbox, Tax ID 1234567890123 finds a test company and anything else finds nothing.
   *
   * Priced as: flux.validation.
   */
  validateTaxId(taxId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/flux/validate/taxid/${encodeURIComponent(String(taxId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * File many VAT returns. `POST /v1/flux/vat-filing/batch`
   *
   * The same as a single filing for each item; each is filed on its own.
   *
   * Priced as: flux.return, flux.line_item.
   */
  vatBatch(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/vat-filing/batch`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
  /**
   * File a VAT return. `POST /v1/flux/vat-filing/single`
   *
   * Files the month's VAT return on the business's tax portal. Send the sales and purchases (the schedule is built from them) or a scheduleUrl to a workbook you made, not both. Charged flux.return for the return and flux.line_item for each schedule row. Seal the login with your shared secret (AES-256-GCM, as the integration guide shows). It is used for this call and never stored. The filingId is your idempotency key.
   *
   * Priced as: flux.return, flux.line_item.
   */
  vatSingle(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/vat-filing/single`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
  /**
   * File many WHT returns. `POST /v1/flux/wht-filing/batch`
   *
   * Priced as: flux.return, flux.line_item.
   */
  whtBatch(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/wht-filing/batch`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
  /**
   * File a WHT return. `POST /v1/flux/wht-filing/single`
   *
   * Files the month's withholding tax return. Charged flux.return for the return and flux.line_item for each schedule row. Seal the login with your shared secret (AES-256-GCM, as the integration guide shows). It is used for this call and never stored.
   *
   * Priced as: flux.return, flux.line_item.
   */
  whtSingle(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/flux/wht-filing/single`, query: options.query, body, idempotency: "none", retrySafe: true, options });
  }
};
var NumenApi = class {
  constructor(runtime) {
    this.runtime = runtime;
  }
  /**
   * Work out a company's CIT. `POST /v1/numen/cit/compute`
   *
   * One company's companies income tax for a year, from its accounts: disallowed and allowed items, capital allowances, losses, CIT, minimum tax, the development levy, credits and what is payable, with every line of the computation. Answered in the response. Charged cit.annual once per company and year, by the transactions it recorded in the year; working the same year out again, and filing it with Flux, are included. Test keys are never charged.
   *
   * Priced as: cit.annual.
   */
  citCompute(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/numen/cit/compute`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Work out CIT for several companies. `POST /v1/numen/cit/compute/batch`
   *
   * Up to 20 companies in one call. Each one is worked out, charged and answered on its own, so one refused company never stops the rest.
   *
   * Priced as: cit.annual.
   */
  citComputeBatch(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/numen/cit/compute/batch`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Get a CIT computation. `GET /v1/numen/cit/compute/{computationId}`
   *
   * A computation made earlier with a key of the same environment, as it was answered. Free.
   */
  citGet(computationId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/numen/cit/compute/${encodeURIComponent(String(computationId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Work out a person's PIT. `POST /v1/numen/pit/filing-pack`
   *
   * From the person's details, statements and transactions, a PIT filing pack: income sorted into categories, reliefs applied, the tax due, a computation document and what the state portal needs. Charged numen.pit.filing_pack once per person and tax year; it includes filing with Flux. For a page that does all of this with the person, see PIT sessions.
   *
   * Priced as: numen.pit.filing_pack.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  pitPack(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/numen/pit/filing-pack`, query: options.query, body, idempotency: "required", retrySafe: true, options });
  }
  /**
   * Get a PIT filing pack. `GET /v1/numen/pit/filing-pack/{packId}`
   *
   * The latest version, or the one you ask for, with fresh links to the documents.
   */
  getPitPack(packId, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/numen/pit/filing-pack/${encodeURIComponent(String(packId))}`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Confirm categories in a PIT pack. `PATCH /v1/numen/pit/filing-pack/{packId}/categories`
   *
   * Confirm or change what some payments were. The pack is worked out again as a new version. Free.
   */
  pitCategories(packId, body, options = {}) {
    return this.runtime.call({ method: "PATCH", path: `/v1/numen/pit/filing-pack/${encodeURIComponent(String(packId))}/categories`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Tax treatment of many transactions. `POST /v1/numen/transaction-tax-treatment/batch`
   *
   * Send transactions as one flat list (up to 500) or grouped by business. Charged numens.transaction for each. Results come to your webhook in parts, then a completed event.
   *
   * Priced as: numens.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  treatBatch(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/numen/transaction-tax-treatment/batch`, query: options.query, body, idempotency: "required", retrySafe: true, options });
  }
  /**
   * Whether a job is still running. `GET /v1/numen/transaction-tax-treatment/batch/{job_id}/status`
   *
   * The results themselves come to your webhook.
   */
  batchStatus(jobId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/numen/transaction-tax-treatment/batch/${encodeURIComponent(String(jobId))}/status`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Tax treatment of a transaction. `POST /v1/numen/transaction-tax-treatment/single`
   *
   * How one business transaction is treated for tax: its category, VAT and WHT, and whether it is deductible. Charged numens.transaction once it is treated. The result comes to your webhook.
   *
   * Priced as: numens.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  treatSingle(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/numen/transaction-tax-treatment/single`, query: options.query, body, idempotency: "required", retrySafe: true, options });
  }
};
var PrismApi = class {
  constructor(runtime) {
    this.runtime = runtime;
  }
  /**
   * Analyse many invoices. `POST /v1/prism/invoice-analyze/batch`
   *
   * Many invoices at once, as one list or grouped by business. Charged prism.invoice for each.
   *
   * Priced as: prism.invoice.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  analyzeBatch(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/prism/invoice-analyze/batch`, query: options.query, body, idempotency: "required", retrySafe: true, options });
  }
  /**
   * Whether a job is still running. `GET /v1/prism/invoice-analyze/batch/{job_id}/status`
   *
   * The results themselves come to your webhook.
   */
  batchStatus(jobId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/prism/invoice-analyze/batch/${encodeURIComponent(String(jobId))}/status`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Analyse an invoice. `POST /v1/prism/invoice-analyze/single`
   *
   * Reads an invoice (from its link or its lines) and says how it is treated for tax: VAT, WHT, and what in it looks wrong. Charged prism.invoice for each invoice. The result comes to your webhook.
   *
   * Priced as: prism.invoice.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  analyzeSingle(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/prism/invoice-analyze/single`, query: options.query, body, idempotency: "required", retrySafe: true, options });
  }
  /**
   * Analyse many invoices (older name). `POST /v1/prism/invoice-treatment/batch`
   *
   * The same as the invoice-analyze endpoint, under its older name.
   *
   * Priced as: prism.invoice.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   * @deprecated An older name: the API reference names its replacement.
   */
  treatmentBatch(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/prism/invoice-treatment/batch`, query: options.query, body, idempotency: "required", retrySafe: true, options });
  }
  /**
   * Analyse an invoice (older name). `POST /v1/prism/invoice-treatment/single`
   *
   * The same as the invoice-analyze endpoint, under its older name.
   *
   * Priced as: prism.invoice.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   * @deprecated An older name: the API reference names its replacement.
   */
  treatmentSingle(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/prism/invoice-treatment/single`, query: options.query, body, idempotency: "required", retrySafe: true, options });
  }
  /**
   * Whether a job is still running (older name). `GET /v1/prism/invoice-treatment/{job_id}/status`
   *
   * The same as the invoice-analyze endpoint, under its older name.
   * @deprecated An older name: the API reference names its replacement.
   */
  treatmentStatus(jobId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/prism/invoice-treatment/${encodeURIComponent(String(jobId))}/status`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
};
var EinvoicingApi = class {
  constructor(runtime) {
    this.runtime = runtime;
  }
  /**
   * Search NRS entities. `GET /v1/einvoicing/entities`
   */
  entities(query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/entities`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * An NRS entity. `GET /v1/einvoicing/entities/{id}`
   */
  entity(id, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/entities/${encodeURIComponent(String(id))}`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Search a merchant's invoices. `GET /v1/einvoicing/invoices`
   */
  searchInvoices(query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/invoices`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Sign an invoice. `POST /v1/einvoicing/invoices/sign`
   *
   * NRS signs (clears) the invoice. Charged einvoicing.invoice once per IRN, only when NRS signs it; sending the same IRN again is not charged again. With the merchant's crypto keys, the QR code comes back too. If NRS does not answer, ask /invoices/{irn}/confirm before sending it again.
   *
   * Priced as: einvoicing.invoice.
   */
  signInvoice(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/sign`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Validate an invoice with NRS. `POST /v1/einvoicing/invoices/validate`
   *
   * NRS checks the invoice without signing it. Free.
   */
  validateInvoice(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/validate`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Confirm an invoice at NRS. `GET /v1/einvoicing/invoices/{irn}/confirm`
   *
   * Whether NRS has the invoice signed.
   */
  confirmInvoice(irn, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/confirm`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Download a signed invoice. `GET /v1/einvoicing/invoices/{irn}/download`
   */
  downloadInvoice(irn, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/download`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Update an invoice's payment status. `PATCH /v1/einvoicing/invoices/{irn}/payment`
   */
  updatePayment(irn, body, options = {}) {
    return this.runtime.call({ method: "PATCH", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/payment`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * A QR code to pay an invoice. `POST /v1/einvoicing/invoices/{irn}/payment-qr`
   *
   * A dynamic EMVCo (NIBSS NQR) code for the amount, carrying the IRN, from the merchant's NQR registration. Nothing is sent to NRS. Free.
   */
  paymentQr(irn, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/payment-qr`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * NRS's QR code for an invoice. `POST /v1/einvoicing/invoices/{irn}/qr`
   *
   * Needs the merchant's crypto keys. Free.
   */
  qr(irn, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/qr`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Confirm receipt of a sent invoice. `PATCH /v1/einvoicing/invoices/{irn}/transmit`
   *
   * For the buyer's side.
   */
  confirmTransmission(irn, body, options = {}) {
    return this.runtime.call({ method: "PATCH", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/transmit`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Send a signed invoice to the buyer. `POST /v1/einvoicing/invoices/{irn}/transmit`
   */
  transmit(irn, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/invoices/${encodeURIComponent(String(irn))}/transmit`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Make an IRN. `POST /v1/einvoicing/irn`
   *
   * From the invoice number, the merchant's Service ID and the issue date, as NRS's template has it. Nothing is sent to NRS. Free.
   */
  makeIrn(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/irn`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Check an IRN with NRS. `POST /v1/einvoicing/irn/validate`
   */
  validateIrn(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/irn/validate`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * List your merchants. `GET /v1/einvoicing/merchants`
   */
  listMerchants(options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/merchants`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Register a merchant. `POST /v1/einvoicing/merchants`
   *
   * A business whose invoices you sign, with its own NRS keys. The keys are checked with NRS straight away. Test keys register the merchant on NRS's sandbox. Free.
   */
  createMerchant(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/merchants`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Remove a merchant. `DELETE /v1/einvoicing/merchants/{id}`
   *
   * Its keys are deleted. Invoices already signed stay with NRS.
   */
  removeMerchant(id, options = {}) {
    return this.runtime.call({ method: "DELETE", path: `/v1/einvoicing/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Get a merchant. `GET /v1/einvoicing/merchants/{id}`
   */
  getMerchant(id, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Change a merchant. `PATCH /v1/einvoicing/merchants/{id}`
   *
   * Change the name or reference, or replace the NRS keys (checked with NRS again).
   */
  updateMerchant(id, body, options = {}) {
    return this.runtime.call({ method: "PATCH", path: `/v1/einvoicing/merchants/${encodeURIComponent(String(id))}`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Report VAT after payment. `POST /v1/einvoicing/reports/vat-postpayment`
   */
  vatPostPayment(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/einvoicing/reports/vat-postpayment`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * An NRS code list. `GET /v1/einvoicing/resources/{list}`
   *
   * The codes NRS accepts in an invoice. Free; kept for a while, so repeat calls are quick.
   */
  resources(list, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/resources/${encodeURIComponent(String(list))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Look up sent invoices by TIN. `GET /v1/einvoicing/transmit/lookup/tin/{tin}`
   */
  lookupTin(tin, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/transmit/lookup/tin/${encodeURIComponent(String(tin))}`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Look up a sent invoice by IRN. `GET /v1/einvoicing/transmit/lookup/{irn}`
   */
  lookupIrn(irn, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/einvoicing/transmit/lookup/${encodeURIComponent(String(irn))}`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
};
var PitApi = class {
  constructor(runtime) {
    this.runtime = runtime;
  }
  /**
   * List your PIT sessions. `GET /v1/pit/sessions`
   *
   * Newest first.
   */
  listSessions(query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/pit/sessions`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Open a hosted PIT session. `POST /v1/pit/sessions`
   *
   * Gives you a link to send the person. On that page, in your colours, they check their details, confirm their income, see their tax and file. The page works out the tax as a PIT filing pack (charged numen.pit.filing_pack when it is worked out) and files with the person's own tax portal login, which is never stored. Every change of status is sent to your webhook as pit.session.updated. The link is shown once; ask for a fresh one with POST /v1/pit/sessions/{id}/link.
   *
   * Priced as: numen.pit.filing_pack, flux.pit.filing.
   */
  createSession(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/pit/sessions`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Get a PIT session. `GET /v1/pit/sessions/{id}`
   */
  getSession(id, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/pit/sessions/${encodeURIComponent(String(id))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Cancel a PIT session. `POST /v1/pit/sessions/{id}/cancel`
   *
   * The link stops working. Not once filing has started.
   */
  cancelSession(id, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/pit/sessions/${encodeURIComponent(String(id))}/cancel`, query: options.query, body: void 0, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Send a fresh link. `POST /v1/pit/sessions/{id}/link`
   *
   * The old link stops working. Also brings an expired session back. Not for a filed or cancelled session.
   */
  sessionLink(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/pit/sessions/${encodeURIComponent(String(id))}/link`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
};
var CountevApi = class {
  constructor(runtime) {
    this.runtime = runtime;
  }
  /**
   * List your merchants. `GET /v1/countev/merchants`
   *
   * Newest first.
   */
  listMerchants(query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Create a merchant. `POST /v1/countev/merchants`
   *
   * A merchant is one business you serve. A merchant made under Countev or Atlas is the same merchant under both. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createMerchant(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Get a merchant. `GET /v1/countev/merchants/{id}`
   */
  getMerchant(id, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Update a merchant. `PATCH /v1/countev/merchants/{id}`
   *
   * Only what you send changes.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  updateMerchant(id, body, options = {}) {
    return this.runtime.call({ method: "PATCH", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * List items. `GET /v1/countev/merchants/{id}/items`
   *
   * Oldest first, a page at a time. Free.
   */
  listItems(id, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Create an item. `POST /v1/countev/merchants/{id}/items`
   *
   * Create a product, and record the stock already on hand with openingStock. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createItem(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Get an item. `GET /v1/countev/merchants/{id}/items/{itemId}`
   */
  getItem(id, itemId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items/${encodeURIComponent(String(itemId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Update an item. `PATCH /v1/countev/merchants/{id}/items/{itemId}`
   *
   * The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  updateItem(id, itemId, body, options = {}) {
    return this.runtime.call({ method: "PATCH", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items/${encodeURIComponent(String(itemId))}`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Record stock on hand. `POST /v1/countev/merchants/{id}/items/{itemId}/opening-stock`
   *
   * For an item with no stock yet: what is on the shelf when you start. After that, use stock receipts and adjustments. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  openingStock(id, itemId, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/items/${encodeURIComponent(String(itemId))}/opening-stock`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * List locations. `GET /v1/countev/merchants/{id}/locations`
   */
  listLocations(id, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/locations`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Add a location. `POST /v1/countev/merchants/{id}/locations`
   *
   * A merchant can have up to 2 locations. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createLocation(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/locations`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Update a location. `PATCH /v1/countev/merchants/{id}/locations/{locationId}`
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  updateLocation(id, locationId, body, options = {}) {
    return this.runtime.call({ method: "PATCH", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/locations/${encodeURIComponent(String(locationId))}`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * An inventory report. `GET /v1/countev/merchants/{id}/reports/{report}`
   *
   * stock-card needs itemId. Free.
   */
  report(id, report, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/reports/${encodeURIComponent(String(report))}`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * List sales and returns. `GET /v1/countev/merchants/{id}/sales`
   *
   * Newest first. Free.
   */
  listSales(id, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Record a sale. `POST /v1/countev/merchants/{id}/sales`
   *
   * A sale at a till or location: takes the stock, records the payment and posts it to the merchant's books. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createSale(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Get a sale. `GET /v1/countev/merchants/{id}/sales/{saleId}`
   */
  getSale(id, saleId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales/${encodeURIComponent(String(saleId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Take a return. `POST /v1/countev/merchants/{id}/sales/{saleId}/returns`
   *
   * Some or all of a sale comes back. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  returnSale(id, saleId, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales/${encodeURIComponent(String(saleId))}/returns`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Void a sale. `POST /v1/countev/merchants/{id}/sales/{saleId}/void`
   *
   * For a sale made in error: the stock comes back and the books are reversed. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  voidSale(id, saleId, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/sales/${encodeURIComponent(String(saleId))}/void`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Stock on hand. `GET /v1/countev/merchants/{id}/stock`
   *
   * By item and location. Free.
   */
  stockLevels(id, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Adjust stock to a count. `POST /v1/countev/merchants/{id}/stock/adjustments`
   *
   * Set what is on the shelf at a location, item by item, with a reason for each difference (breakage, expired, theft, miscount, unrecorded_sale, other). The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  adjustStock(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/adjustments`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Stock movements. `GET /v1/countev/merchants/{id}/stock/movements`
   *
   * Every change to stock, newest first. Free.
   */
  stockMovements(id, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/movements`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Receive stock. `POST /v1/countev/merchants/{id}/stock/receipts`
   *
   * Stock bought from a supplier, received at a location. Updates the average cost and records what is owed to the supplier. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  receiveStock(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/receipts`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Move stock between locations. `POST /v1/countev/merchants/{id}/stock/transfers`
   *
   * Stock leaves at once and is in transit until received (or receive it at once with receive: true). The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  transferStock(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/transfers`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Get a transfer. `GET /v1/countev/merchants/{id}/stock/transfers/{transferId}`
   */
  getTransfer(id, transferId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/transfers/${encodeURIComponent(String(transferId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Receive a transfer. `POST /v1/countev/merchants/{id}/stock/transfers/{transferId}/receive`
   *
   * Receiving one already received changes nothing. The first stock or sale call of a calendar month for a merchant charges countev.merchant_month; it shows as `charged` in that answer.
   *
   * Priced as: countev.merchant_month.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  receiveTransfer(id, transferId, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/stock/transfers/${encodeURIComponent(String(transferId))}/receive`, query: options.query, body: void 0, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * List tills. `GET /v1/countev/merchants/{id}/tills`
   */
  listTills(id, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/tills`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Add a till. `POST /v1/countev/merchants/{id}/tills`
   *
   * A till is a checkout point at a location. Up to 2 per merchant; names are unique in the merchant. Free.
   */
  createTill(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/tills`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Remove a till. `DELETE /v1/countev/merchants/{id}/tills/{tillId}`
   *
   * Sales made at it keep its id.
   */
  removeTill(id, tillId, options = {}) {
    return this.runtime.call({ method: "DELETE", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/tills/${encodeURIComponent(String(tillId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Rename or move a till. `PATCH /v1/countev/merchants/{id}/tills/{tillId}`
   */
  updateTill(id, tillId, body, options = {}) {
    return this.runtime.call({ method: "PATCH", path: `/v1/countev/merchants/${encodeURIComponent(String(id))}/tills/${encodeURIComponent(String(tillId))}`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
};
var AtlasApi = class {
  constructor(runtime) {
    this.runtime = runtime;
  }
  /**
   * List your merchants. `GET /v1/atlas/merchants`
   *
   * Newest first.
   */
  listMerchants(query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Create a merchant. `POST /v1/atlas/merchants`
   *
   * A merchant is one business you serve. A merchant made under Countev or Atlas is the same merchant under both. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createMerchant(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Get a merchant. `GET /v1/atlas/merchants/{id}`
   */
  getMerchant(id, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Update a merchant. `PATCH /v1/atlas/merchants/{id}`
   *
   * Only what you send changes.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  updateMerchant(id, body, options = {}) {
    return this.runtime.call({ method: "PATCH", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Chart of accounts. `GET /v1/atlas/merchants/{id}/accounts`
   *
   * Every account and heading, with its balance. Free.
   */
  accounts(id, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/accounts`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Add an account. `POST /v1/atlas/merchants/{id}/accounts`
   *
   * Under a heading below the top level (for example 6200). It takes the next free code in that heading's block. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createAccount(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/accounts`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Financial statements. `POST /v1/atlas/merchants/{id}/reports/financial-statements`
   *
   * The full set for the period: financial position, profit or loss, changes in equity, cash flows and notes, with the tax computation. Charged atlas.financial_statements when it is produced.
   *
   * Priced as: atlas.financial_statements.
   */
  financialStatements(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/reports/financial-statements`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Management accounts. `POST /v1/atlas/merchants/{id}/reports/management`
   *
   * Income and costs for the period, month by month. Charged atlas.management_report when it is produced.
   *
   * Priced as: atlas.management_report.
   */
  managementReport(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/reports/management`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * A ledger report. `GET /v1/atlas/merchants/{id}/reports/{report}`
   *
   * Free. account narrows general-ledger and account-ledger to one account.
   */
  report(id, report, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/reports/${encodeURIComponent(String(report))}`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Post a transaction. `POST /v1/atlas/merchants/{id}/transactions`
   *
   * A balanced double-entry journal in the merchant's ledger. Charged atlas.transaction once it is posted; a repeat with the same Idempotency-Key is not charged again.
   *
   * Priced as: atlas.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  postTransaction(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/transactions`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Get a transaction. `GET /v1/atlas/merchants/{id}/transactions/{ref}`
   */
  getTransaction(id, ref, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/transactions/${encodeURIComponent(String(ref))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Reverse a transaction. `POST /v1/atlas/merchants/{id}/transactions/{ref}/reverse`
   *
   * Posts the opposite entry. Only transactions you posted can be reversed here; sales and stock are reversed where they were made. Free.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  reverseTransaction(id, ref, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/atlas/merchants/${encodeURIComponent(String(id))}/transactions/${encodeURIComponent(String(ref))}/reverse`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
};
var ConnectApi = class {
  constructor(runtime) {
    this.runtime = runtime;
  }
  /**
   * List your connections. `GET /v1/connect/connections`
   *
   * The businesses connected to your apps, the active ones unless all=true. Free.
   */
  listConnections(query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Disconnect. `DELETE /v1/connect/connections/{id}`
   *
   * Ends the connection from your side. The owner can also end it in TaxStreem, under Settings, Connected apps. Free.
   */
  disconnect(id, options = {}) {
    return this.runtime.call({ method: "DELETE", path: `/v1/connect/connections/${encodeURIComponent(String(id))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: false, options });
  }
  /**
   * Get a connection. `GET /v1/connect/connections/{id}`
   *
   * Free.
   */
  getConnection(id, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * List bills. `GET /v1/connect/connections/{id}/bills`
   *
   * Newest first. Needs books.read. Free.
   */
  listBills(id, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/bills`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Enter a bill. `POST /v1/connect/connections/{id}/bills`
   *
   * A supplier's bill in the business's books. Needs records.write. Charged atlas.transaction once; a repeat with the same Idempotency-Key is not charged again.
   *
   * Priced as: atlas.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createBill(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/bills`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Get a bill. `GET /v1/connect/connections/{id}/bills/{billId}`
   *
   * Needs books.read. Free.
   */
  getBill(id, billId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/bills/${encodeURIComponent(String(billId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Pay a bill. `POST /v1/connect/connections/{id}/bills/{billId}/payments`
   *
   * From the business's wallet (the default) or a record of a bank payment. Needs money.move. When the business approves payments, the payment waits for that approval.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  payBill(id, billId, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/bills/${encodeURIComponent(String(billId))}/payments`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * The business. `GET /v1/connect/connections/{id}/business`
   *
   * Its name, Tax ID, contacts and VAT settings. Any permission. Free.
   */
  business(id, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/business`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Financial statements. `POST /v1/connect/connections/{id}/financial-statements`
   *
   * The full set for the period: financial position, profit or loss, changes in equity, cash flows and notes, with the tax computation. Needs books.read. Charged atlas.financial_statements.
   *
   * Priced as: atlas.financial_statements.
   */
  financialStatements(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/financial-statements`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
  /**
   * List invoices. `GET /v1/connect/connections/{id}/invoices`
   *
   * Newest first. Needs books.read. Free.
   */
  listInvoices(id, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/invoices`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Raise an invoice. `POST /v1/connect/connections/{id}/invoices`
   *
   * Issued in the business's books, with VAT worked out line by line. Needs records.write. Charged atlas.transaction once; a repeat with the same Idempotency-Key is not charged again.
   *
   * Priced as: atlas.transaction.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createInvoice(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/invoices`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Get an invoice. `GET /v1/connect/connections/{id}/invoices/{invoiceId}`
   *
   * Needs books.read. Free.
   */
  getInvoice(id, invoiceId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/invoices/${encodeURIComponent(String(invoiceId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Send a payout. `POST /v1/connect/connections/{id}/payouts`
   *
   * Money out of the business's wallet: a withdrawal to its own bank account, an expense paid to someone, or a refund to a customer. Needs money.move. When the business approves payments, it waits for that approval.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  createPayout(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/payouts`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Get a payout. `GET /v1/connect/connections/{id}/payouts/{payoutId}`
   *
   * Needs money.move. Free.
   */
  getPayout(id, payoutId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/payouts/${encodeURIComponent(String(payoutId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * A ledger report. `GET /v1/connect/connections/{id}/reports/{report}`
   *
   * Needs books.read. The ledger reports are free; management (the management accounts, month by month) is charged atlas.management_report.
   *
   * Priced as: atlas.management_report.
   */
  report(id, report, query, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/reports/${encodeURIComponent(String(report))}`, query: { ...query, ...options.query }, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Ask to file a VAT or WHT return. `POST /v1/connect/connections/{id}/returns`
   *
   * The return for a month waits in the owner's approvals in TaxStreem. Once the owner approves it, Flux files it on the NRS portal. Needs tax.file. flux.return is held from your wallet now, taken once the return is filed, and released if it is refused or fails. Read the return to see where it stands.
   *
   * Priced as: flux.return.
   *
   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.
   */
  requestReturn(id, body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/returns`, query: options.query, body, idempotency: "optional", retrySafe: true, options });
  }
  /**
   * Where a return stands. `GET /v1/connect/connections/{id}/returns/{returnId}`
   *
   * waiting_for_approval, refused, cancelled, filing, filed or failed. The read that first sees it filed takes the held price, and shows charged.
   *
   * Priced as: flux.return.
   */
  getReturn(id, returnId, options = {}) {
    return this.runtime.call({ method: "GET", path: `/v1/connect/connections/${encodeURIComponent(String(id))}/returns/${encodeURIComponent(String(returnId))}`, query: options.query, body: void 0, idempotency: "none", retrySafe: true, options });
  }
  /**
   * Exchange the code for a connection. `POST /v1/connect/token`
   *
   * When the owner approves your app, TaxStreem sends them back to your redirect address with ?code=…&state=…. Send that code here, with the same redirectUri, within 10 minutes. A code works once. Check state against the one you sent before you use the code. Free.
   */
  token(body, options = {}) {
    return this.runtime.call({ method: "POST", path: `/v1/connect/token`, query: options.query, body, idempotency: "none", retrySafe: false, options });
  }
};
var OPERATIONS = [
  {
    "operationId": "fluxCitSingle",
    "product": "flux",
    "method": "citSingle",
    "httpMethod": "POST",
    "path": "/v1/flux/cit-filing/single"
  },
  {
    "operationId": "fluxCompanyAnnualReturns",
    "product": "flux",
    "method": "companyAnnualReturns",
    "httpMethod": "POST",
    "path": "/v1/flux/company-filing/annual-returns"
  },
  {
    "operationId": "fluxCompanyOperation",
    "product": "flux",
    "method": "companyOperation",
    "httpMethod": "POST",
    "path": "/v1/flux/company-filing/operations"
  },
  {
    "operationId": "fluxCompanyPaye",
    "product": "flux",
    "method": "companyPaye",
    "httpMethod": "POST",
    "path": "/v1/flux/company-filing/paye"
  },
  {
    "operationId": "fluxCompanyWht",
    "product": "flux",
    "method": "companyWht",
    "httpMethod": "POST",
    "path": "/v1/flux/company-filing/wht"
  },
  {
    "operationId": "fluxPitBatch",
    "product": "flux",
    "method": "pitBatch",
    "httpMethod": "POST",
    "path": "/v1/flux/pit-filing/batch"
  },
  {
    "operationId": "fluxPitOperation",
    "product": "flux",
    "method": "pitOperation",
    "httpMethod": "POST",
    "path": "/v1/flux/pit-filing/operations"
  },
  {
    "operationId": "fluxPitSingle",
    "product": "flux",
    "method": "pitSingle",
    "httpMethod": "POST",
    "path": "/v1/flux/pit-filing/single"
  },
  {
    "operationId": "fluxTaxProfileRead",
    "product": "flux",
    "method": "taxProfileRead",
    "httpMethod": "POST",
    "path": "/v1/flux/tax-profile"
  },
  {
    "operationId": "fluxTaxProfileGet",
    "product": "flux",
    "method": "taxProfileGet",
    "httpMethod": "GET",
    "path": "/v1/flux/tax-profile/{filerRef}"
  },
  {
    "operationId": "fluxValidateRc",
    "product": "flux",
    "method": "validateRc",
    "httpMethod": "GET",
    "path": "/v1/flux/validate/rc/{rc}"
  },
  {
    "operationId": "fluxValidateTaxId",
    "product": "flux",
    "method": "validateTaxId",
    "httpMethod": "GET",
    "path": "/v1/flux/validate/taxid/{taxId}"
  },
  {
    "operationId": "fluxVatBatch",
    "product": "flux",
    "method": "vatBatch",
    "httpMethod": "POST",
    "path": "/v1/flux/vat-filing/batch"
  },
  {
    "operationId": "fluxVatSingle",
    "product": "flux",
    "method": "vatSingle",
    "httpMethod": "POST",
    "path": "/v1/flux/vat-filing/single"
  },
  {
    "operationId": "fluxWhtBatch",
    "product": "flux",
    "method": "whtBatch",
    "httpMethod": "POST",
    "path": "/v1/flux/wht-filing/batch"
  },
  {
    "operationId": "fluxWhtSingle",
    "product": "flux",
    "method": "whtSingle",
    "httpMethod": "POST",
    "path": "/v1/flux/wht-filing/single"
  },
  {
    "operationId": "numenCitCompute",
    "product": "numen",
    "method": "citCompute",
    "httpMethod": "POST",
    "path": "/v1/numen/cit/compute"
  },
  {
    "operationId": "numenCitComputeBatch",
    "product": "numen",
    "method": "citComputeBatch",
    "httpMethod": "POST",
    "path": "/v1/numen/cit/compute/batch"
  },
  {
    "operationId": "numenCitGet",
    "product": "numen",
    "method": "citGet",
    "httpMethod": "GET",
    "path": "/v1/numen/cit/compute/{computationId}"
  },
  {
    "operationId": "numenPitPack",
    "product": "numen",
    "method": "pitPack",
    "httpMethod": "POST",
    "path": "/v1/numen/pit/filing-pack"
  },
  {
    "operationId": "numenGetPitPack",
    "product": "numen",
    "method": "getPitPack",
    "httpMethod": "GET",
    "path": "/v1/numen/pit/filing-pack/{packId}"
  },
  {
    "operationId": "numenPitCategories",
    "product": "numen",
    "method": "pitCategories",
    "httpMethod": "PATCH",
    "path": "/v1/numen/pit/filing-pack/{packId}/categories"
  },
  {
    "operationId": "numenTreatBatch",
    "product": "numen",
    "method": "treatBatch",
    "httpMethod": "POST",
    "path": "/v1/numen/transaction-tax-treatment/batch"
  },
  {
    "operationId": "numenBatchStatus",
    "product": "numen",
    "method": "batchStatus",
    "httpMethod": "GET",
    "path": "/v1/numen/transaction-tax-treatment/batch/{job_id}/status"
  },
  {
    "operationId": "numenTreatSingle",
    "product": "numen",
    "method": "treatSingle",
    "httpMethod": "POST",
    "path": "/v1/numen/transaction-tax-treatment/single"
  },
  {
    "operationId": "prismAnalyzeBatch",
    "product": "prism",
    "method": "analyzeBatch",
    "httpMethod": "POST",
    "path": "/v1/prism/invoice-analyze/batch"
  },
  {
    "operationId": "prismBatchStatus",
    "product": "prism",
    "method": "batchStatus",
    "httpMethod": "GET",
    "path": "/v1/prism/invoice-analyze/batch/{job_id}/status"
  },
  {
    "operationId": "prismAnalyzeSingle",
    "product": "prism",
    "method": "analyzeSingle",
    "httpMethod": "POST",
    "path": "/v1/prism/invoice-analyze/single"
  },
  {
    "operationId": "prismTreatmentBatch",
    "product": "prism",
    "method": "treatmentBatch",
    "httpMethod": "POST",
    "path": "/v1/prism/invoice-treatment/batch"
  },
  {
    "operationId": "prismTreatmentSingle",
    "product": "prism",
    "method": "treatmentSingle",
    "httpMethod": "POST",
    "path": "/v1/prism/invoice-treatment/single"
  },
  {
    "operationId": "prismTreatmentStatus",
    "product": "prism",
    "method": "treatmentStatus",
    "httpMethod": "GET",
    "path": "/v1/prism/invoice-treatment/{job_id}/status"
  },
  {
    "operationId": "einvoicingEntities",
    "product": "einvoicing",
    "method": "entities",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/entities"
  },
  {
    "operationId": "einvoicingEntity",
    "product": "einvoicing",
    "method": "entity",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/entities/{id}"
  },
  {
    "operationId": "einvoicingSearchInvoices",
    "product": "einvoicing",
    "method": "searchInvoices",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/invoices"
  },
  {
    "operationId": "einvoicingSignInvoice",
    "product": "einvoicing",
    "method": "signInvoice",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/sign"
  },
  {
    "operationId": "einvoicingValidateInvoice",
    "product": "einvoicing",
    "method": "validateInvoice",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/validate"
  },
  {
    "operationId": "einvoicingConfirmInvoice",
    "product": "einvoicing",
    "method": "confirmInvoice",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/invoices/{irn}/confirm"
  },
  {
    "operationId": "einvoicingDownloadInvoice",
    "product": "einvoicing",
    "method": "downloadInvoice",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/invoices/{irn}/download"
  },
  {
    "operationId": "einvoicingUpdatePayment",
    "product": "einvoicing",
    "method": "updatePayment",
    "httpMethod": "PATCH",
    "path": "/v1/einvoicing/invoices/{irn}/payment"
  },
  {
    "operationId": "einvoicingPaymentQr",
    "product": "einvoicing",
    "method": "paymentQr",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/{irn}/payment-qr"
  },
  {
    "operationId": "einvoicingQr",
    "product": "einvoicing",
    "method": "qr",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/{irn}/qr"
  },
  {
    "operationId": "einvoicingConfirmTransmission",
    "product": "einvoicing",
    "method": "confirmTransmission",
    "httpMethod": "PATCH",
    "path": "/v1/einvoicing/invoices/{irn}/transmit"
  },
  {
    "operationId": "einvoicingTransmit",
    "product": "einvoicing",
    "method": "transmit",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/invoices/{irn}/transmit"
  },
  {
    "operationId": "einvoicingMakeIrn",
    "product": "einvoicing",
    "method": "makeIrn",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/irn"
  },
  {
    "operationId": "einvoicingValidateIrn",
    "product": "einvoicing",
    "method": "validateIrn",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/irn/validate"
  },
  {
    "operationId": "einvoicingListMerchants",
    "product": "einvoicing",
    "method": "listMerchants",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/merchants"
  },
  {
    "operationId": "einvoicingCreateMerchant",
    "product": "einvoicing",
    "method": "createMerchant",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/merchants"
  },
  {
    "operationId": "einvoicingRemoveMerchant",
    "product": "einvoicing",
    "method": "removeMerchant",
    "httpMethod": "DELETE",
    "path": "/v1/einvoicing/merchants/{id}"
  },
  {
    "operationId": "einvoicingGetMerchant",
    "product": "einvoicing",
    "method": "getMerchant",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/merchants/{id}"
  },
  {
    "operationId": "einvoicingUpdateMerchant",
    "product": "einvoicing",
    "method": "updateMerchant",
    "httpMethod": "PATCH",
    "path": "/v1/einvoicing/merchants/{id}"
  },
  {
    "operationId": "einvoicingVatPostPayment",
    "product": "einvoicing",
    "method": "vatPostPayment",
    "httpMethod": "POST",
    "path": "/v1/einvoicing/reports/vat-postpayment"
  },
  {
    "operationId": "einvoicingResources",
    "product": "einvoicing",
    "method": "resources",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/resources/{list}"
  },
  {
    "operationId": "einvoicingLookupTin",
    "product": "einvoicing",
    "method": "lookupTin",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/transmit/lookup/tin/{tin}"
  },
  {
    "operationId": "einvoicingLookupIrn",
    "product": "einvoicing",
    "method": "lookupIrn",
    "httpMethod": "GET",
    "path": "/v1/einvoicing/transmit/lookup/{irn}"
  },
  {
    "operationId": "pitListSessions",
    "product": "pit",
    "method": "listSessions",
    "httpMethod": "GET",
    "path": "/v1/pit/sessions"
  },
  {
    "operationId": "pitCreateSession",
    "product": "pit",
    "method": "createSession",
    "httpMethod": "POST",
    "path": "/v1/pit/sessions"
  },
  {
    "operationId": "pitGetSession",
    "product": "pit",
    "method": "getSession",
    "httpMethod": "GET",
    "path": "/v1/pit/sessions/{id}"
  },
  {
    "operationId": "pitCancelSession",
    "product": "pit",
    "method": "cancelSession",
    "httpMethod": "POST",
    "path": "/v1/pit/sessions/{id}/cancel"
  },
  {
    "operationId": "pitSessionLink",
    "product": "pit",
    "method": "sessionLink",
    "httpMethod": "POST",
    "path": "/v1/pit/sessions/{id}/link"
  },
  {
    "operationId": "countevListMerchants",
    "product": "countev",
    "method": "listMerchants",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants"
  },
  {
    "operationId": "countevCreateMerchant",
    "product": "countev",
    "method": "createMerchant",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants"
  },
  {
    "operationId": "countevGetMerchant",
    "product": "countev",
    "method": "getMerchant",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}"
  },
  {
    "operationId": "countevUpdateMerchant",
    "product": "countev",
    "method": "updateMerchant",
    "httpMethod": "PATCH",
    "path": "/v1/countev/merchants/{id}"
  },
  {
    "operationId": "countevListItems",
    "product": "countev",
    "method": "listItems",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/items"
  },
  {
    "operationId": "countevCreateItem",
    "product": "countev",
    "method": "createItem",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/items"
  },
  {
    "operationId": "countevGetItem",
    "product": "countev",
    "method": "getItem",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/items/{itemId}"
  },
  {
    "operationId": "countevUpdateItem",
    "product": "countev",
    "method": "updateItem",
    "httpMethod": "PATCH",
    "path": "/v1/countev/merchants/{id}/items/{itemId}"
  },
  {
    "operationId": "countevOpeningStock",
    "product": "countev",
    "method": "openingStock",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/items/{itemId}/opening-stock"
  },
  {
    "operationId": "countevListLocations",
    "product": "countev",
    "method": "listLocations",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/locations"
  },
  {
    "operationId": "countevCreateLocation",
    "product": "countev",
    "method": "createLocation",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/locations"
  },
  {
    "operationId": "countevUpdateLocation",
    "product": "countev",
    "method": "updateLocation",
    "httpMethod": "PATCH",
    "path": "/v1/countev/merchants/{id}/locations/{locationId}"
  },
  {
    "operationId": "countevReport",
    "product": "countev",
    "method": "report",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/reports/{report}"
  },
  {
    "operationId": "countevListSales",
    "product": "countev",
    "method": "listSales",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/sales"
  },
  {
    "operationId": "countevCreateSale",
    "product": "countev",
    "method": "createSale",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/sales"
  },
  {
    "operationId": "countevGetSale",
    "product": "countev",
    "method": "getSale",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/sales/{saleId}"
  },
  {
    "operationId": "countevReturnSale",
    "product": "countev",
    "method": "returnSale",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/sales/{saleId}/returns"
  },
  {
    "operationId": "countevVoidSale",
    "product": "countev",
    "method": "voidSale",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/sales/{saleId}/void"
  },
  {
    "operationId": "countevStockLevels",
    "product": "countev",
    "method": "stockLevels",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/stock"
  },
  {
    "operationId": "countevAdjustStock",
    "product": "countev",
    "method": "adjustStock",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/stock/adjustments"
  },
  {
    "operationId": "countevStockMovements",
    "product": "countev",
    "method": "stockMovements",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/stock/movements"
  },
  {
    "operationId": "countevReceiveStock",
    "product": "countev",
    "method": "receiveStock",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/stock/receipts"
  },
  {
    "operationId": "countevTransferStock",
    "product": "countev",
    "method": "transferStock",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/stock/transfers"
  },
  {
    "operationId": "countevGetTransfer",
    "product": "countev",
    "method": "getTransfer",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/stock/transfers/{transferId}"
  },
  {
    "operationId": "countevReceiveTransfer",
    "product": "countev",
    "method": "receiveTransfer",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/stock/transfers/{transferId}/receive"
  },
  {
    "operationId": "countevListTills",
    "product": "countev",
    "method": "listTills",
    "httpMethod": "GET",
    "path": "/v1/countev/merchants/{id}/tills"
  },
  {
    "operationId": "countevCreateTill",
    "product": "countev",
    "method": "createTill",
    "httpMethod": "POST",
    "path": "/v1/countev/merchants/{id}/tills"
  },
  {
    "operationId": "countevRemoveTill",
    "product": "countev",
    "method": "removeTill",
    "httpMethod": "DELETE",
    "path": "/v1/countev/merchants/{id}/tills/{tillId}"
  },
  {
    "operationId": "countevUpdateTill",
    "product": "countev",
    "method": "updateTill",
    "httpMethod": "PATCH",
    "path": "/v1/countev/merchants/{id}/tills/{tillId}"
  },
  {
    "operationId": "atlasListMerchants",
    "product": "atlas",
    "method": "listMerchants",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants"
  },
  {
    "operationId": "atlasCreateMerchant",
    "product": "atlas",
    "method": "createMerchant",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants"
  },
  {
    "operationId": "atlasGetMerchant",
    "product": "atlas",
    "method": "getMerchant",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants/{id}"
  },
  {
    "operationId": "atlasUpdateMerchant",
    "product": "atlas",
    "method": "updateMerchant",
    "httpMethod": "PATCH",
    "path": "/v1/atlas/merchants/{id}"
  },
  {
    "operationId": "atlasAccounts",
    "product": "atlas",
    "method": "accounts",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants/{id}/accounts"
  },
  {
    "operationId": "atlasCreateAccount",
    "product": "atlas",
    "method": "createAccount",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/accounts"
  },
  {
    "operationId": "atlasFinancialStatements",
    "product": "atlas",
    "method": "financialStatements",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/reports/financial-statements"
  },
  {
    "operationId": "atlasManagementReport",
    "product": "atlas",
    "method": "managementReport",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/reports/management"
  },
  {
    "operationId": "atlasReport",
    "product": "atlas",
    "method": "report",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants/{id}/reports/{report}"
  },
  {
    "operationId": "atlasPostTransaction",
    "product": "atlas",
    "method": "postTransaction",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/transactions"
  },
  {
    "operationId": "atlasGetTransaction",
    "product": "atlas",
    "method": "getTransaction",
    "httpMethod": "GET",
    "path": "/v1/atlas/merchants/{id}/transactions/{ref}"
  },
  {
    "operationId": "atlasReverseTransaction",
    "product": "atlas",
    "method": "reverseTransaction",
    "httpMethod": "POST",
    "path": "/v1/atlas/merchants/{id}/transactions/{ref}/reverse"
  },
  {
    "operationId": "connectListConnections",
    "product": "connect",
    "method": "listConnections",
    "httpMethod": "GET",
    "path": "/v1/connect/connections"
  },
  {
    "operationId": "connectDisconnect",
    "product": "connect",
    "method": "disconnect",
    "httpMethod": "DELETE",
    "path": "/v1/connect/connections/{id}"
  },
  {
    "operationId": "connectGetConnection",
    "product": "connect",
    "method": "getConnection",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}"
  },
  {
    "operationId": "connectListBills",
    "product": "connect",
    "method": "listBills",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/bills"
  },
  {
    "operationId": "connectCreateBill",
    "product": "connect",
    "method": "createBill",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/bills"
  },
  {
    "operationId": "connectGetBill",
    "product": "connect",
    "method": "getBill",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/bills/{billId}"
  },
  {
    "operationId": "connectPayBill",
    "product": "connect",
    "method": "payBill",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/bills/{billId}/payments"
  },
  {
    "operationId": "connectBusiness",
    "product": "connect",
    "method": "business",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/business"
  },
  {
    "operationId": "connectFinancialStatements",
    "product": "connect",
    "method": "financialStatements",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/financial-statements"
  },
  {
    "operationId": "connectListInvoices",
    "product": "connect",
    "method": "listInvoices",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/invoices"
  },
  {
    "operationId": "connectCreateInvoice",
    "product": "connect",
    "method": "createInvoice",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/invoices"
  },
  {
    "operationId": "connectGetInvoice",
    "product": "connect",
    "method": "getInvoice",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/invoices/{invoiceId}"
  },
  {
    "operationId": "connectCreatePayout",
    "product": "connect",
    "method": "createPayout",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/payouts"
  },
  {
    "operationId": "connectGetPayout",
    "product": "connect",
    "method": "getPayout",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/payouts/{payoutId}"
  },
  {
    "operationId": "connectReport",
    "product": "connect",
    "method": "report",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/reports/{report}"
  },
  {
    "operationId": "connectRequestReturn",
    "product": "connect",
    "method": "requestReturn",
    "httpMethod": "POST",
    "path": "/v1/connect/connections/{id}/returns"
  },
  {
    "operationId": "connectGetReturn",
    "product": "connect",
    "method": "getReturn",
    "httpMethod": "GET",
    "path": "/v1/connect/connections/{id}/returns/{returnId}"
  },
  {
    "operationId": "connectToken",
    "product": "connect",
    "method": "token",
    "httpMethod": "POST",
    "path": "/v1/connect/token"
  }
];

// src/services/flux.ts
var FluxResource = class extends FluxApi {
  /** @deprecated Use vatSingle. */
  fileVatSingle(payload, options) {
    return this.vatSingle(payload, options);
  }
  /** @deprecated Use vatBatch. */
  fileVatBatch(payload, options) {
    return this.vatBatch(payload, options);
  }
  /** @deprecated Use whtSingle. */
  fileWhtSingle(payload, options) {
    return this.whtSingle(payload, options);
  }
  /** @deprecated Use whtBatch. */
  fileWhtBatch(payload, options) {
    return this.whtBatch(payload, options);
  }
};

// src/services/encryption.service.ts

function sealLogin(sharedSecret, login) {
  if (!sharedSecret) throw new Error("TaxStreem: sealing a login needs your shared secret.");
  const key = _crypto.createHash.call(void 0, "sha256").update(sharedSecret).digest();
  const iv = _crypto.randomBytes.call(void 0, 12);
  const cipher = _crypto.createCipheriv.call(void 0, "aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(sharedSecret, "utf8"));
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(login), "utf8"), cipher.final()]);
  return Buffer.concat([iv, ciphertext, cipher.getAuthTag()]).toString("base64");
}
var EncryptionService = class {
  constructor(sharedSecret) {
    this.sharedSecret = sharedSecret;
  }
  /** Seals an NRS login ({ email, password }) or a LIRS login ({ payerId, password }). */
  sealLogin(login) {
    return sealLogin(this.sharedSecret, login);
  }
  /**
   * The version 1 name of sealLogin.
   * @deprecated Use taxstreem.sealLogin(login).
   */
  encryptTaxProMaxCredential(tpmCred) {
    return sealLogin(this.sharedSecret, tpmCred);
  }
};

// src/webhooks.ts

function verifyWebhook(rawBody, signature, secret) {
  if (!signature || !secret) return false;
  const expected = _crypto.createHmac.call(void 0, "sha512", secret).update(typeof rawBody === "string" ? Buffer.from(rawBody, "utf8") : Buffer.from(rawBody)).digest();
  let given;
  try {
    given = Buffer.from(signature.trim(), "hex");
  } catch (e3) {
    return false;
  }
  return given.length === expected.length && _crypto.timingSafeEqual.call(void 0, given, expected);
}

// src/index.ts
var TaxStreem = class {
  /** VAT, WHT and CIT with the NRS; PIT, PAYE, WHT and annual returns with LIRS. */
  
  /** Tax treatment of transactions, CIT computations and PIT filing packs. */
  
  /** Supplier invoices read and checked. */
  
  /** Invoices validated, signed and cleared with the NRS. */
  
  /** Hosted PIT sessions. */
  
  /** Inventory for your merchants. */
  
  /** Books for your merchants. */
  
  /** Businesses that connected your app. */
  
  /** Seals tax portal logins with your shared secret. */
  
  
  constructor(apiKey, sharedSecret, options) {
    this.runtime = new TaxStreemRuntime({ ...options, apiKey, sharedSecret });
    this.flux = new FluxResource(this.runtime);
    this.numen = new NumenApi(this.runtime);
    this.prism = new PrismApi(this.runtime);
    this.einvoicing = new EinvoicingApi(this.runtime);
    this.pit = new PitApi(this.runtime);
    this.countev = new CountevApi(this.runtime);
    this.atlas = new AtlasApi(this.runtime);
    this.connect = new ConnectApi(this.runtime);
    this.encryption = new EncryptionService(sharedSecret);
  }
  /** Seals an NRS login ({ email, password }) or a LIRS login ({ payerId, password }) for a filing request. */
  sealLogin(login) {
    return this.encryption.sealLogin(login);
  }
  /** Checks a webhook delivery's X-Webhook-Signature against the raw body and your webhook secret. */
  static verifyWebhook(rawBody, signature, secret) {
    return verifyWebhook(rawBody, signature, secret);
  }
};

















exports.AtlasApi = AtlasApi; exports.ConnectApi = ConnectApi; exports.CountevApi = CountevApi; exports.EinvoicingApi = EinvoicingApi; exports.EncryptionService = EncryptionService; exports.FluxApi = FluxApi; exports.FluxResource = FluxResource; exports.NumenApi = NumenApi; exports.OPERATIONS = OPERATIONS; exports.PitApi = PitApi; exports.PrismApi = PrismApi; exports.TaxStreem = TaxStreem; exports.TaxStreemError = TaxStreemError; exports.TaxStreemRuntime = TaxStreemRuntime; exports.sealLogin = sealLogin; exports.verifyWebhook = verifyWebhook;
