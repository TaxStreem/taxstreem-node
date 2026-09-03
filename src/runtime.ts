import crypto from 'crypto';
import { TaxStreemError, TaxStreemValidationError, TaxStreemFieldError } from './errors';

export interface TaxStreemConfig {
    apiKey: string;
    sharedSecret: string;
    debug?: boolean;
    // TODO: default to true once Ayo confirms the canonical signing string
    // (see PR/message to Ayo re: timestamp + "." + rawBody). Until then,
    // signing is opt-in only — do not flip the default without confirmation.
    signRequests?: boolean;
}

const NON_RETRYABLE_STATUSES = [400, 401, 402, 403, 404, 422];

function buildSignaturePayload(timestamp: string, rawBody: string): string {
    // UNCONFIRMED: exact canonical format is not specified anywhere in the
    // Postman collection or portal docs — only that signing is HMAC-SHA256
    // "over the payload using sharedSecret." This is a guess, currently
    // pending confirmation from Ayo.
    // TODO: confirm exact format with Chris/Ayo.
    return `${timestamp}.${rawBody}`;
}

function generateHmacSignature(secret: string, message: string): string {
    return crypto.createHmac('sha256', secret).update(message, 'utf8').digest('hex');
}

export class TaxStreemRuntime {
    private readonly baseUrl: string;

    constructor(private readonly config: TaxStreemConfig) {
        this.baseUrl = 'https://api.taxstreem.com/v1';
    }

    public get debug(): boolean {
        return !!this.config.debug;
    }

    async request<T>(method: string, path: string, body?: any): Promise<T> {
        const url = `${this.baseUrl}${path}`;
        const isFormData = body instanceof FormData;

        const baseHeaders: Record<string, string> = {
            'x-api-key': this.config.apiKey,
            'User-Agent': 'TaxStreem-Node-SDK/1.0.0',
        };

        // multipart/form-data requests must NOT set Content-Type manually —
        // fetch derives the correct header (including the boundary) from
        // the FormData instance itself. Setting it here breaks upload
        // parsing on the server, per the vendor-upload spec.
        if (!isFormData) {
            baseHeaders['Content-Type'] = 'application/json';
        }

        // Computed once, reused for both the signature and the request body,
        // so they can never silently diverge from two separate stringify calls.
        // UNCONFIRMED: signing contract for multipart bodies is undocumented —
        // rawBody is left empty for FormData rather than guessed.
        const rawBody = body ? (isFormData ? '' : JSON.stringify(body)) : '';

        const maxRetries = 3;
        let lastError: TaxStreemError | null = null;

        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            // Signing is opt-in via config.signRequests (see TODO on the
            // interface above) — per the docs, signature verification is
            // an account-level feature, not a universal requirement, and
            // the exact canonical string being signed is still unconfirmed.
            // Timestamp/signature are generated fresh on every attempt when
            // enabled, never hoisted outside this loop: reusing a stale
            // timestamp across retries can fail signature-freshness checks
            // on accounts with signing enabled — a bug that would only show
            // up intermittently, under retry conditions.
            let timestamp: string | undefined;
            let signature: string | undefined;

            if (this.config.signRequests) {
                timestamp = Date.now().toString();
                signature = generateHmacSignature(
                    this.config.sharedSecret,
                    buildSignaturePayload(timestamp, rawBody),
                );
            }

            const headers: Record<string, string> = { ...baseHeaders };
            if (this.config.signRequests && timestamp && signature) {
                headers['x-timestamp'] = timestamp;
                headers['x-signature'] = signature;
            }

            const fetchOptions: RequestInit = { method, headers };
            if (body) {
                fetchOptions.body = isFormData ? body : rawBody;
            }

            if (this.config.debug) {
                console.log(`HTTP Request (Attempt ${attempt + 1}/${maxRetries + 1}): ${method} ${url}`);
                if (body && attempt === 0) {
                    console.log(`[TaxStreem] Body:`, isFormData ? '<multipart/form-data>' : rawBody);
                }
            }

            const response = await fetch(url, fetchOptions);

            if (response.status === 200 || response.status === 202) {
                const data = await response.json();
                if (this.config.debug) {
                    console.log(`[TaxStreem] Response:`, JSON.stringify(data, null, 2));
                }
                return data as T;
            }

            const errorData = await response.json().catch(() => ({}));

            const message: string =
                errorData?.error?.message ??
                errorData?.message ??
                `TaxStreem Error: ${response.statusText}`;

            const fieldErrors: TaxStreemFieldError[] | undefined = errorData?.errors;

            const error: TaxStreemError = fieldErrors
                ? new TaxStreemValidationError(message, response.status, fieldErrors)
                : new TaxStreemError(message, response.status);

            if (this.config.debug) {
                console.error(`[TaxStreem] - ERROR (Attempt ${attempt + 1}) -`, response.status, errorData);
            }

            const isNonRetryable = NON_RETRYABLE_STATUSES.includes(response.status);
            if (isNonRetryable || attempt === maxRetries) {
                throw error;
            }

            lastError = error;

            const retryAfterHeader = response.headers.get('Retry-After');
            const retryAfterMs = retryAfterHeader ? Number(retryAfterHeader) * 1000 : NaN;

            const baseDelay = 1000;
            const backoffMs = Math.min(10000, baseDelay * Math.pow(2, attempt));
            const jitter = Math.random() * 200;
            const delay = Number.isFinite(retryAfterMs) && retryAfterMs > 0 ? retryAfterMs : backoffMs + jitter;

            if (this.config.debug) {
                console.log(`[TaxStreem] Retrying in ${delay}ms...`);
            }

            await new Promise(resolve => setTimeout(resolve, delay));
        }

        throw lastError || new TaxStreemError('Request failed after retries', 0);
    }
}