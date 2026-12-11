import { randomUUID } from 'crypto';

export interface TaxStreemConfig {
  apiKey: string;
  sharedSecret: string;
  /** The API's address. Test (txsm_test_) and live (txsm_live_) keys both use https://api.taxstreem.com. */
  baseUrl?: string;
  /** Logs each call's method, path and status (never the key or the body). */
  debug?: boolean;
  /** Retries for calls that are safe to repeat (reads, and calls with an idempotency key or filing id). Default 2. */
  maxRetries?: number;
  /** Gives up on one attempt after this long. Default 60 seconds. */
  timeoutMs?: number;
  /** A fetch to use instead of the global one (for tests or proxies). */
  fetch?: typeof fetch;
}

/** Options every method takes as its last argument. */
export interface RequestOptions {
  /** Sent as the Idempotency-Key header where the endpoint takes one. Reuse it only to retry the same call. */
  idempotencyKey?: string;
  /** Extra query parameters. */
  query?: Record<string, string | number | boolean | undefined | null>;
  /** Abort the call. */
  signal?: AbortSignal;
}

/** The API's answer: `status` is "success" and `data` holds the result. */
export interface TaxStreemResponse<T = any> {
  status?: string;
  message?: string;
  data?: T;
  [key: string]: any;
}

/** An error answer from the API, or a call that could not be completed. */
export class TaxStreemError extends Error {
  /** HTTP status, or 0 when no answer came back. */
  readonly status: number;
  /** A machine-readable code when the API gives one, e.g. DAILY_CAP_EXCEEDED. */
  readonly code?: string;
  /** Field-level problems: [{ field, message }]. */
  readonly errors: Array<{ field?: string; message: string }>;
  /** The whole answer, as sent. */
  readonly body: unknown;

  constructor(message: string, status: number, body?: any) {
    super(message);
    this.name = 'TaxStreemError';
    this.status = status;
    this.code = body && typeof body === 'object' && typeof body.code === 'string' ? body.code : undefined;
    this.errors = body && typeof body === 'object' && Array.isArray(body.errors) ? body.errors : [];
    this.body = body;
  }
}

interface Call {
  method: string;
  path: string;
  query?: RequestOptions['query'];
  body?: unknown;
  idempotency: 'none' | 'optional' | 'required';
  retrySafe: boolean;
  options: RequestOptions;
}

/** Drops trailing slashes in one pass (a regular expression here can run slowly on a long run of slashes). */
function trimTrailingSlashes(value: string): string {
  let end = value.length;
  while (end > 0 && value.charCodeAt(end - 1) === 47) end--;
  return value.slice(0, end);
}

const RETRY_STATUSES = new Set([429, 500, 502, 503, 504]);
const VERSION = '2.0.0';

export class TaxStreemRuntime {
  private readonly baseUrl: string;
  private readonly maxRetries: number;
  private readonly timeoutMs: number;
  private readonly fetcher: typeof fetch;

  constructor(private readonly config: TaxStreemConfig) {
    if (!config.apiKey) throw new Error('TaxStreem: an API key is needed (txsm_test_… or txsm_live_…).');
    const base = trimTrailingSlashes(config.baseUrl ?? 'https://api.taxstreem.com');
    this.baseUrl = base.endsWith('/v1') ? base.slice(0, -3) : base;
    this.maxRetries = config.maxRetries ?? 2;
    this.timeoutMs = config.timeoutMs ?? 60_000;
    const f = config.fetch ?? (globalThis as any).fetch;
    if (!f) throw new Error('TaxStreem: no fetch available. Use Node.js 18 or later, or pass one as options.fetch.');
    this.fetcher = f;
  }

  public get debug(): boolean {
    return !!this.config.debug;
  }

  /** Calls one endpoint. Used by the generated product classes. */
  async call<T = any>(c: Call): Promise<TaxStreemResponse<T>> {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(c.query ?? {})) if (v !== undefined && v !== null) qs.set(k, String(v));
    const url = `${this.baseUrl}${c.path}${qs.toString() ? `?${qs}` : ''}`;
    const headers: Record<string, string> = {
      accept: 'application/json',
      'x-api-key': this.config.apiKey,
      'user-agent': `taxstreem-node/${VERSION}`,
    };
    if (c.body !== undefined) headers['content-type'] = 'application/json';
    if (c.idempotency !== 'none') headers['idempotency-key'] = c.options.idempotencyKey ?? randomUUID();
    const payload = c.body !== undefined ? JSON.stringify(c.body) : undefined;
    const attempts = c.retrySafe ? this.maxRetries + 1 : 1;

    let last: TaxStreemError | null = null;
    for (let attempt = 0; attempt < attempts; attempt++) {
      if (attempt > 0) await sleep(backoff(attempt));
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      const onAbort = () => controller.abort();
      c.options.signal?.addEventListener('abort', onAbort);
      try {
        const res = await this.fetcher(url, { method: c.method, headers, body: payload, signal: controller.signal });
        const text = await res.text();
        let body: any = text;
        try { body = text ? JSON.parse(text) : null; } catch { /* not JSON */ }
        if (this.debug) console.log(`[TaxStreem] ${c.method} ${c.path} -> ${res.status}`);
        if (res.ok) return body as TaxStreemResponse<T>;
        const message = (body && typeof body === 'object' && body.message) || `TaxStreem answered ${res.status}`;
        last = new TaxStreemError(message, res.status, body);
        // A spent daily cap stays spent until 00:00 UTC; retrying only uses up the attempts.
        if (!RETRY_STATUSES.has(res.status) || last.code === 'DAILY_CAP_EXCEEDED') throw last;
      } catch (e: any) {
        if (e instanceof TaxStreemError && (!RETRY_STATUSES.has(e.status) || e.code === 'DAILY_CAP_EXCEEDED')) throw e;
        if (c.options.signal?.aborted) throw new TaxStreemError('The call was cancelled.', 0);
        if (!(e instanceof TaxStreemError)) {
          last = new TaxStreemError(controller.signal.aborted ? `No answer within ${this.timeoutMs} ms.` : `Could not reach TaxStreem: ${e?.message ?? e}`, 0);
          if (this.debug) console.log(`[TaxStreem] ${c.method} ${c.path} -> ${last.message}`);
        }
      } finally {
        clearTimeout(timer);
        c.options.signal?.removeEventListener('abort', onAbort);
      }
    }
    throw last ?? new TaxStreemError('The call failed.', 0);
  }

  /**
   * The older call style, kept for code written against version 1: `path` is under /v1, e.g. "/flux/vat-filing/single".
   * @deprecated Use the product methods, e.g. taxstreem.flux.vatSingle(body).
   */
  async request<T>(method: string, path: string, body?: any): Promise<T> {
    return this.call({ method, path: `/v1${path}`, body, idempotency: 'none', retrySafe: method === 'GET', options: {} }) as Promise<T>;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Full jitter: a random wait up to 0.5 s, 1 s, 2 s... capped at 8 s. */
const backoff = (attempt: number) => Math.random() * Math.min(8000, 500 * 2 ** (attempt - 1));
