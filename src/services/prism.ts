// src/services/prism.ts

import { TaxStreemRuntime } from '../runtime';
import {
    PrismInvoiceAnalysisPayload,
    PrismBatchPayload,
    PrismJobResponse,
    PrismJobStatusResponse,
    PrismVendorUploadOptions,
    PrismVendorUploadResponse,
} from '../interfaces/prism';

export class PrismResource {
    constructor(private readonly runtime: TaxStreemRuntime) { }

    /**
     * Submit a single invoice for AI-driven tax compliance analysis.
     * Despite the Overview page describing this as synchronous, the
     * endpoint spec and example response confirm it is asynchronous —
     * returns a 202 job envelope (jobId + statusUrl), same pattern as
     * Numen. Flagged to Ayo as a doc contradiction.
     */
    async analyzeSingle(payload: PrismInvoiceAnalysisPayload): Promise<PrismJobResponse> {
        return this.runtime.request<PrismJobResponse>(
            'POST',
            '/prism/invoice-analyze/single',
            payload
        );
    }

    /**
     * Submit up to 500 invoices for batch analysis.
     * payload.invoices and payload.clients are mutually exclusive.
     */
    async analyzeBatch(payload: PrismBatchPayload): Promise<PrismJobResponse> {
        return this.runtime.request<PrismJobResponse>(
            'POST',
            '/prism/invoice-analyze/batch',
            payload
        );
    }

    /**
     * Poll status of a queued Prism job (single or batch).
     */
    async getJobStatus(jobId: string): Promise<PrismJobStatusResponse> {
        return this.runtime.request<PrismJobStatusResponse>(
            'GET',
            `/prism/invoice-analyze/batch/${jobId}/status`
        );
    }

    /**
     * Upload a vendor document (invoice, receipt, or purchase order) for
     * OCR extraction and tax-field parsing. Unlike analyzeSingle/analyzeBatch,
     * this endpoint is genuinely synchronous — 200 OK with extracted data
     * directly in the body, no job/polling pattern.
     *
     * Accepts the file as a Buffer + filename rather than a file path, so
     * this works identically across Node runtimes and is testable without
     * touching disk.
     */
    async vendorUpload(
        file: Buffer,
        options: PrismVendorUploadOptions
    ): Promise<PrismVendorUploadResponse> {
        const form = new FormData();
        const blob = new Blob([Uint8Array.from(file)]);
        form.append('file', blob, options.filename ?? 'document');
        form.append('documentType', options.documentType);
        if (options.vendorId) form.append('vendorId', options.vendorId);
        if (options.currency) form.append('currency', options.currency);

        return this.runtime.request<PrismVendorUploadResponse>(
            'POST',
            '/prism/vendor-upload',
            form
        );
    }
}