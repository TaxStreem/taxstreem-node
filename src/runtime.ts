export interface TaxStreemConfig {
    apiKey: string;
    sharedSecret: string;
    debug?: boolean;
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
        const headers: Record<string, string> = {
            'x-api-key': this.config.apiKey,
            'Content-Type': 'application/json',
            'User-Agent': 'TaxStreem-Node-SDK/1.0.0',
        };

        let fetchOptions: RequestInit = {
            method,
            headers,
        };

        if (body) {
            const payload = JSON.stringify(body);
            fetchOptions.body = payload;
        }

        const maxRetries = 3;
        let lastError: Error | null = null;

        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                if (this.config.debug) {
                    console.log(`HTTP Request (Attempt ${attempt + 1}/${maxRetries + 1}): ${method} ${url}`);
                    if (body && attempt === 0) {
                        console.log(`[TaxStreem] Body:`, JSON.stringify(body, null, 2));
                    }
                }

                const response = await fetch(url, fetchOptions);

                if (!(response.status === 200 || response.status === 202)) {
                    const errorData = await response.json().catch(() => ({}));
                    const errorMessage = errorData.message || `TaxStreem Error: ${response.statusText}`;

                    if (this.config.debug) {
                        console.error(`[TaxStreem] - ERROR (Attempt ${attempt + 1}) - `, response.status, errorData);
                    }

                    // Don't retry on client errors that won't change with a retry
                    const nonRetryableStatuses = [400, 401, 403, 404, 422];
                    if (nonRetryableStatuses.includes(response.status) || attempt === maxRetries) {
                        throw new Error(errorMessage);
                    }

                    lastError = new Error(errorMessage);
                } else {
                    const data = await response.json();
                    if (this.config.debug) {
                        console.log(`[TaxStreem] Response:`, JSON.stringify(data, null, 2));
                    }
                    return data as T;
                }
            } catch (error: any) {
                lastError = error;
                if (attempt === maxRetries) break;

                // Don't retry if it's a non-retryable error we just threw
                const nonRetryableStatuses = [400, 401, 403, 404, 422];
                if (error.message && nonRetryableStatuses.some(status => error.message.includes(status.toString()))) {
                    throw error;
                }
            }

            // Exponential backoff with jitter
            const baseDelay = 1000; // 1 second
            const delay = Math.min(10000, baseDelay * Math.pow(2, attempt)); // Max 10s
            const jitter = Math.random() * 200; // Small jitter

            if (this.config.debug) {
                console.log(`[TaxStreem] Retrying in ${delay + jitter}ms...`);
            }

            await new Promise(resolve => setTimeout(resolve, delay + jitter));
        }

        throw lastError || new Error('Request failed after retries');
    }
}
