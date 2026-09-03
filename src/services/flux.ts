import { TaxStreemRuntime } from '../runtime';
import { VatFilingPayload, VatFilingBatchPayload, VatFilingResponse, VatFilingBatchResponse } from '../interfaces/vat';
import { WhtFilingPayload, WhtFilingBatchPayload, WhtFilingResponse } from '../interfaces/wht';

export class FluxResource {
    constructor(private readonly runtime: TaxStreemRuntime) { }

    /**
     * Submit a single VAT filing
     */
    async fileVatSingle(payload: VatFilingPayload): Promise<VatFilingResponse> {
        return this.runtime.request<VatFilingResponse>('POST', '/vat/filing/single', payload);
    }

    /**
     * Submit a batch of VAT filings
     */
    async fileVatBatch(payload: VatFilingBatchPayload): Promise<VatFilingBatchResponse> {
        return this.runtime.request<VatFilingBatchResponse>('POST', '/vat/filing/batch', payload);
    }

    /**
     * Submit a single WHT filing
     */
    async fileWhtSingle(payload: WhtFilingPayload): Promise<WhtFilingResponse> {
        return this.runtime.request<WhtFilingResponse>('POST', '/wht/filing/single', payload);
    }

    /**
     * Submit a batch of WHT filings
     */
    async fileWhtBatch(payload: WhtFilingBatchPayload): Promise<WhtFilingResponse> {
        return this.runtime.request<WhtFilingResponse>('POST', '/wht/filing/batch', payload);
    }
}