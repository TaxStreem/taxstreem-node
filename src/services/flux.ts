import { TaxStreemRuntime } from '../runtime';
import { VatFilingPayload, FilingResponse, VatFilingBatchPayload, BatchFilingResponse } from '../interfaces/vat';

export class FluxResource {
    constructor(private readonly runtime: TaxStreemRuntime) { }

    /**
     * Submit a single VAT filing
     */
    async fileVatSingle(payload: VatFilingPayload): Promise<FilingResponse> {
        return this.runtime.request<FilingResponse>('POST', '/flux/vat-filing/single', payload);
    }

    /**
     * Submit a batch of VAT filings
     */
    async fileVatBatch(payload: VatFilingBatchPayload): Promise<BatchFilingResponse> {
        return this.runtime.request<BatchFilingResponse>('POST', '/flux/vat-filing/batch', payload);
    }
}

