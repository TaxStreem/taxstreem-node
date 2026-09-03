// src/services/numen.ts

import { TaxStreemRuntime } from '../runtime';
import {
    NumenSingleTransactionPayload,
    NumenBatchPayload,
    NumenJobResponse,
    NumenJobStatusResponse,
} from '../interfaces/numen';

export class NumenResource {
    constructor(private readonly runtime: TaxStreemRuntime) { }

    /**
     * Submit a single business transaction for AI-driven tax classification.
     * Despite being "single", this is asynchronous — returns a 202 job
     * envelope (jobId + statusUrl), not an immediate classification result.
     */
    async classifySingle(payload: NumenSingleTransactionPayload): Promise<NumenJobResponse> {
        return this.runtime.request<NumenJobResponse>(
            'POST',
            '/numen/transaction-tax-treatment/single',
            payload
        );
    }

    /**
     * Submit up to 500 transactions for batch classification.
     * payload.transactions and payload.businesses are mutually exclusive.
     */
    async classifyBatch(payload: NumenBatchPayload): Promise<NumenJobResponse> {
        return this.runtime.request<NumenJobResponse>(
            'POST',
            '/numen/transaction-tax-treatment/batch',
            payload
        );
    }

    /**
     * Poll status of a queued Numen job. Used for both single and batch
     * submissions — single-transaction responses also return a
     * `/batch/{jobId}/status` statusUrl, per the docs.
     */
    async getJobStatus(jobId: string): Promise<NumenJobStatusResponse> {
        return this.runtime.request<NumenJobStatusResponse>(
            'GET',
            `/numen/transaction-tax-treatment/batch/${jobId}/status`
        );
    }
}