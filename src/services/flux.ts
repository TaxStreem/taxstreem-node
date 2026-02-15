import { TaxStreemRuntime } from '../runtime';
import { VatFilingPayload, FilingResponse, VatFilingBatchPayload, BatchFilingResponse } from '../interfaces/vat';
import { WhtFilingPayload, WhtFilingBatchPayload } from '../interfaces/wht';


export class FluxResource {
    constructor(private readonly runtime: TaxStreemRuntime) { }

    /**
     * Submit a single VAT filing
     */
    async fileVatSingle(payload: VatFilingPayload): Promise<FilingResponse> {
        if (this.runtime.debug) {
            console.log(`{"event": "Sending out request, plan: FLUX","type": "VAT-Single"}`);
        }
        return this.runtime.request<FilingResponse>('POST', '/flux/vat-filing/single', payload);
    }

    /**
     * Submit a batch of VAT filings
     */
    async fileVatBatch(payload: VatFilingBatchPayload): Promise<BatchFilingResponse> {
        if (this.runtime.debug) {
            console.log(`{"event": "Sending out request, plan: FLUX","type": "VAT-Batch"}`);
        }
        return this.runtime.request<BatchFilingResponse>('POST', '/flux/vat-filing/batch', payload);
    }

    /**
     * Submit a single WHT filing
     */
    async fileWhtSingle(payload: WhtFilingPayload): Promise<FilingResponse> {
        if (this.runtime.debug) {
            console.log(`{"event": "Sending out request, plan: FLUX","type": "WHT-Single"}`);
        }
        return this.runtime.request<FilingResponse>('POST', '/flux/wht-filing/single', payload);
    }

    /**
     * Submit a batch of WHT filings
     */
    async fileWhtBatch(payload: WhtFilingBatchPayload): Promise<BatchFilingResponse> {
        if (this.runtime.debug) {
            console.log(`{"event": "Sending out request, plan: FLUX","type": "WHT-Batch"}`);
        }
        return this.runtime.request<BatchFilingResponse>('POST', '/flux/wht-filing/batch', payload);
    }
}

