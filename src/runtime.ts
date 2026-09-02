import { TaxStreemError, TaxStreemValidationError, TaxStreemFieldError } from './errors';

export interface TaxStreemConfig {
    apiKey: string;
    sharedSecret: string;
    debug?: boolean;
}

const NON_RETRYABLE_STATUSES = [400, 401, 402, 403, 404, 422];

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

        const headers: Record<string, string> = {
            'x-api-key': this.config.apiKey,
            'User-Agent': 'TaxStreem-Node-SDK/1.0.0',
        };

        // multipart/form-data requests must NOT set Content-Type manually —
        // fetch derives the correct header (including the boundary) from
        // the FormData instance itself. Setting it here breaks upload
        // parsing on the server, per the vendor-upload spec.
        if (!isFormData) {
            headers['Content-Type'] = 'application/json';
        }

        const fetchOptions: RequestInit = { method, headers };
        if (body) {
            fetchOptions.body = isFormData ? body : JSON.stringify(body);
        }

        const maxRetries = 3;
        let lastError: TaxStreemError | null = null;

        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            if (this.config.debug) {
                console.log(`HTTP Request (Attempt ${attempt + 1}/${maxRetries + 1}): ${method} ${url}`);
                if (body && attempt === 0) {
                    console.log(`[TaxStreem] Body:`, isFormData ? '<multipart/form-data>' : JSON.stringify(body, null, 2));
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